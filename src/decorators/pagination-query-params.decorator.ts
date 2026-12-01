import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { Request } from 'express';

import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGINATION_SIZE,
} from 'src/constants/controllers.constant';

export interface IPaginationQueryParams {
  page: number;
  limit: number;
  filter: { [key: string]: any };
  size: number;
  sort: string;
  offset: number;
  search: string;
  populate: string;
  populateSelect: string;
  projection: { [key: string]: number };
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

const isIsoDateString = (value: unknown): value is string =>
  typeof value === 'string' &&
  ISO_DATE_PATTERN.test(value) &&
  !isNaN(Date.parse(value));

/**
 * `$in` on dates means "exactly one of these timestamps", which is almost
 * never what a date filter wants. When `in` holds exactly two date strings,
 * treat it as an inclusive range: { $gte: start, $lte: end }.
 */
const convertDateInToRange = (node: any): any => {
  if (Array.isArray(node)) return node.map(convertDateInToRange);
  if (!node || typeof node !== 'object') return node;

  const inValues = node.$in;
  if (
    Array.isArray(inValues) &&
    inValues.length === 2 &&
    inValues.every(isIsoDateString)
  ) {
    const [a, b] = inValues;
    const [start, end] = Date.parse(a) <= Date.parse(b) ? [a, b] : [b, a];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { $in: _ignored, ...rest } = node;
    return { ...convertDateInToRange(rest), $gte: start, $lte: end };
  }

  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      convertDateInToRange(value),
    ]),
  );
};

export const PaginationQueryParams = createParamDecorator(
  (data, ctx: ExecutionContext): IPaginationQueryParams => {
    const req: Request = ctx.switchToHttp().getRequest();
    const page = (parseInt(req.query.page as string) || 1) - 1;
    const size = parseInt(req.query.size as string) || DEFAULT_PAGE_SIZE;
    const search = (req.query.search as string) || '';
    const populate = (req.query.populate as string)?.trim() || '';
    const populateSelect = (req.query.populateSelect as string)?.trim() || '';
    const sort = (req.query.sort as string)?.trim() || 'createdAt:-1';
    const select = (req.query.select as string)?.trim() || ''; // New projection parameter

    const sortPattern = /^([a-zA-Z0-9]+:[0-9]+, )*([a-zA-Z0-9]+:[-0-9]+)$/;
    if (!sort.match(sortPattern))
      throw new BadRequestException('Invalid sort parameter');

    // Throw error if populateSelect is defined but populate is not and populateSelect is  not a string
    if ((populateSelect && !populate) || typeof populateSelect !== 'string') {
      throw new BadRequestException(
        'populateSelect is defined but populate is not, or populateSelect is not a string, or populateSelect is not a valid string',
      );
    }

    if (isNaN(page) || page < 0 || isNaN(size) || size < 1) {
      throw new BadRequestException('Invalid pagination params');
    }
    //   Check if page and size are valid
    if (size > MAX_PAGINATION_SIZE) {
      throw new BadRequestException(
        `Invalid pagination params: Max size is ${MAX_PAGINATION_SIZE}`,
      );
    }

    // const filterStr = JSON.stringify((req.query.filter as string) || '{}').slice(1, -1)
    const filterStr = (req.query.filter as string) || '{}';

    try {
      const parsedFilter = JSON.parse(
        filterStr
          .replace(
            /\b(gte|gt|lte|lt|in|nin|eq|ne|size|or|not|exists)\b/g,
            (match) => `$${match}`,
          )
          .replace(/\\/g, ''),
      );
      const filter = convertDateInToRange(parsedFilter);
      // Parse `select` to create projection object
      const projection = select
        ? select.split(',').reduce(
            (acc, field) => {
              field = field.trim();
              const isExclusion = field.startsWith('-');
              const key = isExclusion ? field.slice(1) : field;

              if (!key) return acc; // Ignore empty keys

              const newMode = isExclusion ? 0 : 1;

              // Check if we already have a conflicting projection type
              if (Object.keys(acc).length > 0) {
                const existingMode = Object.values(acc)[0]; // Get first value (1 or 0)

                if (existingMode !== newMode) {
                  throw new BadRequestException(
                    'Cannot mix inclusion and exclusion fields in projection',
                  );
                }
              }

              acc[key] = newMode;
              return acc;
            },
            {} as Record<string, number>,
          )
        : {};

      // Ensure `_id` is not included when using exclusion projection
      if (Object.values(projection)[0] === 0) {
        projection['_id'] = 0;
      }

      const limit = size;
      const offset = page * limit;
      return {
        page,
        limit,
        size,
        offset,
        sort,
        filter,
        search,
        populate,
        populateSelect,
        projection,
      };
    } catch (_err) {
      throw new BadRequestException(
        `filter ${req.query.filter} is not correctly formatted`,
      );
    }
  },
);
