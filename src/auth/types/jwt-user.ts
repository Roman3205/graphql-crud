import { Role } from 'src/common/enums/role.enum';

export type JwtUser = {
  userId: number;
  role: Role;
};
