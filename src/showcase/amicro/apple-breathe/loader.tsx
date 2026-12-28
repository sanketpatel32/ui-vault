/** @jsxRuntime classic */
// https://github.com/Subhan-code/Amicro--Micro-transitions-/blob/fa5f8ffbe39537a8db191806066b8773c47c82e9/registry/ui/loading/apple-breathe.tsx · 2026-12-28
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

export const AppleBreathe = () => {
  return (
    <div className="relative flex items-center justify-center w-12 h-12">
      {[0, 60, 120, 180, 240, 300].map((angle, idx) => {
        // Alternating color teal-blue palette
        const bgClass =
          idx % 2 === 0
            ? "bg-teal-400/35 dark:bg-teal-400/40"
            : "bg-cyan-400/35 dark:bg-cyan-400/40";
        return (
          <motion.div
            key={angle}
            className={`absolute w-3.5 h-3.5 rounded-full ${bgClass}`}
            style={{ transformOrigin: "center" }}
            animate={{
              scale: [1, 1.75, 1],
              x: [0, Math.cos((angle * Math.PI) / 180) * 11, 0],
              y: [0, Math.sin((angle * Math.PI) / 180) * 11, 0],
            }}
            transition={{
              duration: 3.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      })}
    </div>
  );
};
