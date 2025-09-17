import { IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateStatusDto {
  @IsNotEmpty()
  collect_id: string;

  @IsOptional()
  order_amount?: number;

  @IsOptional()
  transaction_amount?: number;

  @IsOptional()
  payment_mode?: string;

  @IsOptional()
  payment_details?: string;

  @IsOptional()
  bank_reference?: string;

  @IsOptional()
  payment_message?: string;

  @IsOptional()
  status?: string;

  @IsOptional()
  error_message?: string;

  @IsOptional()
  payment_time?: Date;

  @IsOptional()
  custom_order_id?: string;
}
