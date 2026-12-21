function resolveOwner(owner) {
  if (!owner) return null;
  if (typeof owner === 'object' && owner._id) {
    return { id: String(owner._id), name: owner.name ?? null, role: owner.role ?? null };
  }
  return { id: String(owner), name: null, role: null };
}

/** Safe service DTO for API responses. */
export function toServiceDto(service) {
  if (!service) return null;
  return {
    id: String(service._id),
    name: service.name,
    description: service.description ?? '',
    environment: service.environment,
    criticality: service.criticality,
    ownerUserId: resolveOwner(service.ownerUserId)?.id ?? String(service.ownerUserId),
    owner: resolveOwner(service.ownerUserId),
    healthStatus: service.healthStatus ?? 'Unknown',
    healthSource: service.healthSource ?? 'Manual',
    dataOrigin: service.dataOrigin ?? 'USER',
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  };
}
