import { ObjectType, Field, Int, GraphQLISODateTime } from '@nestjs/graphql';

@ObjectType()
export class TransactionEdge {
  @Field(() => String) cursor: string;
  @Field(() => Int) amount: number;
  @Field(() => GraphQLISODateTime) createdAt: Date;
}

@ObjectType()
export class TransactionPageInfo {
  @Field(() => Boolean) hasNextPage: boolean;
  @Field(() => String, { nullable: true }) endCursor: string | null;
}

@ObjectType()
export class TransactionConnection {
  @Field(() => [TransactionEdge]) edges: TransactionEdge[];
  @Field(() => TransactionPageInfo) pageInfo: TransactionPageInfo;
  @Field(() => Int) totalCount: number;
}

@ObjectType()
export class MonthlyStatsResponse {
  @Field(() => String) month: string;
  @Field(() => Int) income: number;
  @Field(() => Int) expense: number;
  @Field(() => Int) count: number;
}

@ObjectType()
export class AccountResponse {
  @Field(() => String) id: string;
  @Field(() => String) currency: string;
  @Field(() => Int) balance: number;
  @Field(() => Int) available: number;
  @Field(() => TransactionConnection) transactions: TransactionConnection;
}

@ObjectType()
export class UserResponse {
  @Field(() => String) name: string;
  @Field(() => [AccountResponse]) accounts: AccountResponse[];
  @Field(() => [MonthlyStatsResponse]) monthlyStats: MonthlyStatsResponse[];
}
