export type DistortionMode = 0 | 1 | 2;

export interface DistortionModeOption {
  id: DistortionMode;
  label: string;
}

export const DISTORTION_MODES: readonly DistortionModeOption[] = [
  { id: 0, label: 'Concave' },
  { id: 1, label: 'Convex' },
  { id: 2, label: 'Ripple' },
] as const;

export const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_texture;
  uniform vec2 u_resolution;
  uniform vec2 u_texResolution;
  uniform vec2 u_mouse;
  uniform float u_hover;
  uniform float u_radius;
  uniform float u_strength;
  uniform float u_time;
  uniform int u_mode;

  vec2 coverUV(vec2 uv, vec2 res, vec2 texRes) {
    vec2 s = res;
    vec2 i = texRes;
    float rs = s.x / s.y;
    float ri = i.x / i.y;
    vec2 newSize = rs < ri
      ? vec2(i.x * s.y / i.y, s.y)
      : vec2(s.x, i.y * s.x / i.x);
    vec2 offset = (rs < ri
      ? vec2((newSize.x - s.x) / 2.0, 0.0)
      : vec2(0.0, (newSize.y - s.y) / 2.0)) / newSize;
    return uv * s / newSize + offset;
  }

  void main() {
    float aspect = u_resolution.x / u_resolution.y;
    vec2 uv = v_uv;
    vec2 dir = uv - u_mouse;
    vec2 aspectDir = vec2(dir.x * aspect, dir.y);
    float dist = length(aspectDir);

    vec2 distortedUV = uv;
    float highlight = 0.0;
    float shadow = 0.0;
    float chromShift = 0.0;

    if (u_hover > 0.001) {
      float r = max(0.001, u_radius);
      float t = clamp(1.0 - dist / r, 0.0, 1.0);
      float smoothFalloff = t * t * (3.0 - 2.0 * t);

      if (u_mode == 0) {
        // Concave (pinch inward with subtle swirl)
        float pinch = pow(smoothFalloff, 1.35) * u_strength * u_hover;
        float swirl = sin(u_time * 2.0 + dist * 16.0) * 0.015 * smoothFalloff * u_hover;
        vec2 tangent = vec2(-aspectDir.y, aspectDir.x);

        vec2 offset = (dir * pinch * 0.95) + (tangent / vec2(aspect, 1.0)) * swirl;
        distortedUV = uv + offset;

        float rim = smoothstep(0.05, 0.28, t) * (1.0 - smoothstep(0.28, 0.65, t));
        float lightDot = dot(normalize(aspectDir + 0.0001), normalize(vec2(-0.6, -0.8)));
        highlight = rim * max(0.0, lightDot) * 0.22 * u_hover;
        shadow = pow(smoothFalloff, 2.6) * 0.08 * u_hover;
        chromShift = rim * 0.0035 * u_strength * u_hover;
      } else if (u_mode == 1) {
        // Convex (liquid dome bulge)
        float bulge = pow(smoothFalloff, 1.2) * u_strength * 0.85 * u_hover;
        distortedUV = uv - dir * bulge;

        float domeLight = dot(normalize(aspectDir + 0.0001), normalize(vec2(0.5, 0.7)));
        highlight = smoothFalloff * (1.0 - smoothFalloff) * 4.0 * max(0.0, domeLight) * 0.2 * u_hover;
        chromShift = smoothFalloff * 0.0028 * u_strength * u_hover;
      } else {
        // Ripple (animated concentric waves)
        float wave = sin(dist * 42.0 - u_time * 5.2);
        float amp = wave * smoothFalloff * u_strength * 0.032 * u_hover;
        vec2 radial = normalize(aspectDir + 0.0001) / vec2(aspect, 1.0);
        distortedUV = uv + radial * amp;

        highlight = max(0.0, wave) * smoothFalloff * 0.14 * u_hover;
        shadow = max(0.0, -wave) * smoothFalloff * 0.05 * u_hover;
        chromShift = abs(wave) * smoothFalloff * 0.0022 * u_strength * u_hover;
      }
    }

    vec2 sampleUV = coverUV(distortedUV, u_resolution, u_texResolution);

    vec2 shiftVec = normalize(aspectDir + 0.0001) * chromShift;
    float rCol = texture2D(u_texture, clamp(sampleUV + shiftVec, 0.0, 1.0)).r;
    float gCol = texture2D(u_texture, clamp(sampleUV, 0.0, 1.0)).g;
    float bCol = texture2D(u_texture, clamp(sampleUV - shiftVec, 0.0, 1.0)).b;

    vec3 color = vec3(rCol, gCol, bCol) - vec3(shadow) + vec3(highlight);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;
