import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private configService: ConfigService,
        private jwtService: JwtService
    ) { }

    canActivate(context: ExecutionContext): boolean {
        const ctx = GqlExecutionContext.create(context);
        const { req } = ctx.getContext();

        const authHeader = req.headers.authorization;


        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];


            try {
                // Verify and decode the JWT token
                const secret = this.configService.get<string>('JWT_SECRET');


                if (!secret) {

                    throw new Error('JWT_SECRET not configured');
                }

                const decoded = this.jwtService.verify(token, { secret });


                // Set user object with role from JWT payload
                req.user = {
                    id: decoded.sub,
                    name: decoded.name,
                    role: decoded.role,
                    roles: [decoded.role], // Convert single role to array for RolesGuard
                };

                return true;
            } catch (error) {
                // JWT verification failed

                return false;
            }
        }


        // For many queries, we allow public access based on requirements
        return true;
    }
}
