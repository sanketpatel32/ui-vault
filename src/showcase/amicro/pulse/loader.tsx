/** @jsxRuntime classic */
// https://github.com/Subhan-code/Amicro--Micro-transitions-/blob/fa5f8ffbe39537a8db191806066b8773c47c82e9/registry/ui/loading/pulse.tsx · 2026-12-28
/*
MIT License

Copyright (c) 2026 SYED  SUBHAN UDDIN

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import React from "react";
import { motion } from "framer-motion";

interface PulseProps {
  size?: number;
  color?: string;
  className?: string;
}

export function Pulse({ size = 12, color = "bg-blue-500", className = "" }: PulseProps) {
  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Center Solid Point */}
      <span className={`absolute w-full h-full rounded-full ${color}`} />

      {/* Pulsing ring 1 */}
      <motion.span
        initial={{ scale: 1, opacity: 0.5 }}
        animate={{ scale: 2.8, opacity: 0 }}
        transition={{
          repeat: Infinity,
          duration: 1.8,
          ease: "easeOut",
        }}
        className={`absolute w-full h-full rounded-full ${color} opacity-40`}
      />

      {/* Pulsing ring 2 */}
      <motion.span
        initial={{ scale: 1, opacity: 0.5 }}
        animate={{ scale: 2.8, opacity: 0 }}
        transition={{
          repeat: Infinity,
          duration: 1.8,
          delay: 0.6,
          ease: "easeOut",
        }}
        className={`absolute w-full h-full rounded-full ${color} opacity-40`}
      />
    </div>
  );
}
