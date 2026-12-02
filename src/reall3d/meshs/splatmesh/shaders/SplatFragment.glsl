// ==============================================
// Copyright (c) 2025 reall3d.com, MIT license
// ==============================================
precision highp float;

uniform float lightFactor;
uniform float minAlpha, maxDistSq;
uniform bool useSimilarExp, isMotion;
varying vec4 vColor;
varying vec4 vPosition;

void main() {

    float alpha = vColor.a;
    if (alpha < minAlpha) {
        discard;
    }

    float distSq = dot(vPosition.xy, vPosition.xy);
    if (distSq > maxDistSq) {
        discard;
    }

    if (vPosition.z >= 1.0) {
        gl_FragColor = vec4(vColor.rgba);
        return;
    }

    alpha *= fnExp(distSq);
    if (alpha <= minAlpha) {
        discard;
    }

    gl_FragColor = vec4(lightFactor * vColor.rgb, alpha);
}
