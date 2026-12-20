export const ROLES = Object.freeze({
  ADMIN: 'Admin',
  ENGINEER: 'Engineer',
  VIEWER: 'Viewer',
});

export const ROLE_VALUES = Object.freeze([ROLES.ADMIN, ROLES.ENGINEER, ROLES.VIEWER]);

export const DATA_ORIGINS = Object.freeze({
  USER: 'USER',
  SIMULATED: 'SIMULATED',
});

export const DATA_ORIGIN_VALUES = Object.freeze([DATA_ORIGINS.USER, DATA_ORIGINS.SIMULATED]);
