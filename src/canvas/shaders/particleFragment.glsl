uniform float uTime;
uniform float uOpacity;

varying vec3 vColor;
varying float vAlpha;
varying float vDistance;

void main() {
  // Circular point with soft glow
  vec2 center = gl_PointCoord - vec2(0.5);
  float dist = length(center);
  
  // Discard fragments outside circle
  if (dist > 0.5) discard;
  
  // Soft glow falloff
  float glow = 1.0 - smoothstep(0.0, 0.5, dist);
  float core = 1.0 - smoothstep(0.0, 0.15, dist);
  
  // Pulsing effect
  float pulse = 0.85 + 0.15 * sin(uTime * 2.0 + vDistance * 0.5);
  
  // Combine
  vec3 finalColor = vColor * (glow * 0.6 + core * 0.4);
  float finalAlpha = (glow * 0.5 + core * 0.8) * vAlpha * pulse * uOpacity;
  
  gl_FragColor = vec4(finalColor, finalAlpha);
}
