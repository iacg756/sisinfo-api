import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { PaginationQueryDto } from '../dto/paginationQuery.dto';

export const FilterQuery = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    if (request.method !== 'GET') {
      return plainToInstance(PaginationQueryDto, request.query, {
        enableImplicitConversion: true,
      });
    }

    const query = request.query;
    const filter: Record<string, any> = {};
    const transformedQuery: Record<string, any> = {};

    Object.keys(query).forEach((key) => {
      if (key.startsWith('filter[') && key.endsWith(']')) {
        const field = key.slice(7, -1);
        const value = query[key];

        if (field.includes('.')) {
          setNestedValue(filter, field, value);
        } else {
          filter[field] = value;
        }
      } else {
        transformedQuery[key] = query[key];
      }
    });

    if (Object.keys(filter).length > 0) {
      transformedQuery.filter = filter;
    } else if (query.filter) {
      transformedQuery.filter = query.filter;
    }

    return plainToInstance(PaginationQueryDto, transformedQuery, {
      enableImplicitConversion: true,
    });
  },
);

function setNestedValue(obj: Record<string, any>, path: string, value: any) {
  const keys = path.split('.');
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
}
