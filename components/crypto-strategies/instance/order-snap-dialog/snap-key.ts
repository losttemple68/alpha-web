/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

import { OrderSnap } from "@/types/strategy.request.dto";

export const buildSnapKey = (k: OrderSnap) =>
  `${k.clientOrderId}::${k.operateType}`;