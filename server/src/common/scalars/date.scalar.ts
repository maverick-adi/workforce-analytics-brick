import { CustomScalar, Scalar } from '@nestjs/graphql';
import { Kind, ValueNode } from 'graphql';

@Scalar('CustomDate')
export class DateScalar implements CustomScalar<string, Date> {
    description = 'Date custom scalar type (YYYY-MM-DD)';

    parseValue(value: string): Date {
        return new Date(value); // value from the client
    }

    serialize(value: Date): string {
        return value.toISOString().split('T')[0]; // value sent to the client
    }

    parseLiteral(ast: ValueNode): Date {
        if (ast.kind === Kind.STRING) {
            return new Date(ast.value);
        }
        return null as any;
    }
}
