// https://github.com/Subhan-code/Amicro--Micro-transitions-/blob/main/registry/ui/entrance/zoom-in.tsx · 2026-12-28
/*
MIT License
Copyright (c) 2026 SYED SUBHAN UDDIN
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

interface ZoomInProps {
  children: React.ReactNode;
  duration?: number;
  delay?: number;
  initialScale?: number;
  initialBlur?: string;
  className?: string;
}

export function ZoomIn({
  children,
  duration = 0.7,
  delay = 0,
  initialScale = 0.85,
  initialBlur = "12px",
  className = "",
}: ZoomInProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: initialScale, filter: `blur(${initialBlur})` }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // easeOutExpo
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
