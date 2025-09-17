import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateOrderDto {
  @IsNotEmpty()
  school_id: string;

  @IsOptional()
  trustee_id?: string;

  @IsNotEmpty()
  student_info: { name: string; id: string; email: string };

  @IsOptional()
  gateway_name?: string;

  @IsOptional()
  custom_order_id?: string;
}
