import jwt from 'jsonwebtoken';

export const JWT_ISSUER = 'opsvault';
export const JWT_AUDIENCE = 'opsvault-api';
export const JWT_ALGORITHM = 'HS256';

export function signAccessToken(userId, config) {
  return jwt.sign({ sub: String(userId) }, config.jwtSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: config.jwtExpiresIn,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

/**
 * Verify signature, algorithm, issuer, audience, expiry and subject.
 * Throws a jsonwebtoken error on any failure.
 */
export function verifyAccessToken(token, config) {
  const payload = jwt.verify(token, config.jwtSecret, {
    algorithms: [JWT_ALGORITHM],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
  if (typeof payload === 'string' || typeof payload.sub !== 'string' || payload.sub === '') {
    throw new jwt.JsonWebTokenError('Token subject is missing');
  }
  return payload;
}
