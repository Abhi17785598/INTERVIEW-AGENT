import { applyDecorators, Type } from '@nestjs/common';
import { ApiCreatedResponse, ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { ApiResponseDto } from '../dto/api-response.dto';

function buildEnvelopeSchema<TModel extends Type<unknown>>(model: TModel, isArray: boolean) {
  return {
    allOf: [
      { $ref: getSchemaPath(ApiResponseDto) },
      {
        properties: {
          data: isArray
            ? { type: 'array', items: { $ref: getSchemaPath(model) } }
            : { $ref: getSchemaPath(model) },
        },
      },
    ],
  };
}

export const ApiOkResponseData = <TModel extends Type<unknown>>(
  model: TModel,
  options: { description?: string; isArray?: boolean } = {},
): MethodDecorator =>
  applyDecorators(
    ApiExtraModels(ApiResponseDto, model),
    ApiOkResponse({
      description: options.description,
      schema: buildEnvelopeSchema(model, options.isArray ?? false),
    }),
  );

export const ApiCreatedResponseData = <TModel extends Type<unknown>>(
  model: TModel,
  options: { description?: string; isArray?: boolean } = {},
): MethodDecorator =>
  applyDecorators(
    ApiExtraModels(ApiResponseDto, model),
    ApiCreatedResponse({
      description: options.description,
      schema: buildEnvelopeSchema(model, options.isArray ?? false),
    }),
  );
