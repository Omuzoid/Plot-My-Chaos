uniform float uTime;
uniform float uMorphProgress;
uniform vec3 uMousePosition;
uniform float uMouseRadius;
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aTarget;
attribute float aRandom;
attribute vec3 aColor;

varying vec3 vColor;
varying float vAlpha;
varying float vDistance;

// Custom easing function (ease-in-out cubic)
float easeInOutCubic(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
}

void main() {
  // Morph between current position and target
  float morphEased = easeInOutCubic(clamp(uMorphProgress, 0.0, 1.0));
  vec3 morphedPosition = mix(position, aTarget, morphEased);
  
  // Add organic floating motion
  float floatX = sin(uTime * 0.3 + aRandom * 6.28) * 0.08;
  float floatY = cos(uTime * 0.4 + aRandom * 3.14) * 0.06;
  float floatZ = sin(uTime * 0.2 + aRandom * 4.71) * 0.05;
  morphedPosition += vec3(floatX, floatY, floatZ);
  
  // Mouse displacement field
  vec4 worldPos = modelMatrix * vec4(morphedPosition, 1.0);
  float mouseDistance = distance(worldPos.xyz, uMousePosition);
  float mouseInfluence = smoothstep(uMouseRadius, 0.0, mouseDistance);
  vec3 pushDirection = normalize(worldPos.xyz - uMousePosition + vec3(0.001));
  morphedPosition += pushDirection * mouseInfluence * 0.5;
  
  // Calculate final position
  vec4 mvPosition = modelViewMatrix * vec4(morphedPosition, 1.0);
  
  // Size attenuation
  float sizeAttenuation = (1.0 / -mvPosition.z);
  gl_PointSize = uSize * uPixelRatio * sizeAttenuation * (0.5 + aRandom * 0.5);
  gl_PointSize = max(gl_PointSize, 1.0);
  
  gl_Position = projectionMatrix * mvPosition;
  
  // Pass to fragment shader
  vColor = aColor;
  vAlpha = 0.6 + mouseInfluence * 0.4;
  vDistance = -mvPosition.z;
}
