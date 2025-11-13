import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { PaginationQueryDto } from '../dto/paginationQuery.dto';

export const FilterQuery = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const query = request.query;
    const filter: Record<string, any> = {};
    const transformedQuery: Record<string, any> = {};

    Object.keys(query).forEach((key) => {
      if (key.startsWith('filter[') && key.endsWith(']')) {
        const field = key.slice(7, -1);
        filter[field] = query[key];
      } else {
        transformedQuery[key] = query[key];
      }
    });

    if (Object.keys(filter).length > 0) {
      transformedQuery.filter = filter;
    } else {
      transformedQuery.filter = query.filter;
    }

    return plainToInstance(PaginationQueryDto, transformedQuery, {
      enableImplicitConversion: true,
    });
  },
);
