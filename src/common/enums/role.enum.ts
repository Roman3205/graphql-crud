import { registerEnumType } from '@nestjs/graphql';
import { Role } from 'generated/prisma';

registerEnumType(Role, { name: 'Role' });

export { Role };
