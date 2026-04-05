import { ObjectType, Field } from '@nestjs/graphql';
import { Coach } from '../../coaches/entities/coach.entity';

@ObjectType()
export class AuthPayload {
  @Field(() => String)
  token: string;

  @Field(() => Coach)
  coach: Coach;
}
