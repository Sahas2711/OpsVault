/** Safe user DTO. Never includes passwordHash. */
export function toUserDto(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/** Minimal public user shape for populated references. */
export function toUserSummary(user) {
  if (!user) return null;
  if (typeof user === 'object' && user._id) {
    return {
      id: String(user._id),
      name: user.name ?? null,
      role: user.role ?? null,
    };
  }
  return { id: String(user), name: null, role: null };
}
