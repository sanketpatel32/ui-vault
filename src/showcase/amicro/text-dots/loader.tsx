/** @jsxRuntime classic */
// https://github.com/Subhan-code/Amicro--Micro-transitions-/blob/fa5f8ffbe39537a8db191806066b8773c47c82e9/registry/ui/loading/text-dots.tsx · 2026-12-28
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

export const TextDots = () => {
  return (
    <div className="font-medium text-lg text-zinc-900 dark:text-white flex w-24">
      <span>Thinking</span>
      <span className="flex w-6 pl-0.5">
        <motion.span
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, times: [0, 0.2, 0.8, 1] }}
        >
          .
        </motion.span>
        <motion.span
          animate={{ opacity: [0, 0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, times: [0, 0.4, 0.8, 1] }}
        >
          .
        </motion.span>
        <motion.span
          animate={{ opacity: [0, 0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, times: [0, 0.6, 0.8, 1] }}
        >
          .
        </motion.span>
      </span>
    </div>
  );
};
