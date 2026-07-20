import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 'Request completed successfully' })
  message!: string;

  @ApiProperty()
  data!: T;
}

export class ApiErrorDetailsDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ example: '/api/interview/start' })
  path!: string;

  @ApiProperty({ example: '2026-07-17T10:00:00.000Z' })
  timestamp!: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ nullable: true, example: null })
  data!: null;

  @ApiProperty({ type: ApiErrorDetailsDto })
  error!: ApiErrorDetailsDto;
}
