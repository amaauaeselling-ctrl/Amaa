/* Pure calculation functions, with SI inputs and explicit validation. */
(function (root) {
  'use strict';
  const positive = (n, name) => {
    if (!Number.isFinite(n) || n <= 0) throw new Error(name + ' must be greater than zero.');
    return n;
  };
  const nonnegative = (n, name) => {
    if (!Number.isFinite(n) || n < 0) throw new Error(name + ' must be zero or greater.');
    return n;
  };
  const pf = n => {
    positive(n, 'Power factor');
    if (n > 1) throw new Error('Power factor must not exceed 1.');
    return n;
  };
  const factor = phase => {
    if (phase === '1') return 1;
    if (phase === '3') return Math.sqrt(3);
    throw new Error('Select a valid circuit type.');
  };
  const calc = {
    duct({flow, velocity, ratio}) {
      const q = positive(flow, 'Airflow') / 1000;
      const area = q / positive(velocity, 'Air velocity');
      positive(ratio, 'Width-to-height ratio');
      if (ratio < 1) throw new Error('Width-to-height ratio must be at least 1.');
      const h = Math.sqrt(area / ratio);
      return {area, diameter: Math.sqrt(4 * area / Math.PI) * 1000, width: h * ratio * 1000, height: h * 1000};
    },
    sensible({flow, delta, density, cp}) {
      const kw = positive(flow, 'Airflow') / 1000 * nonnegative(delta, 'Temperature difference') * positive(density, 'Air density') * positive(cp, 'Specific heat');
      return {kw, tr: kw / 3.51685284};
    },
    current({power, voltage, powerFactor, phase}) {
      const amps = positive(power, 'Electrical input power') * 1000 / (factor(phase) * positive(voltage, 'Voltage') * pf(powerFactor));
      return {amps, kva: power / powerFactor};
    },
    drop({current, length, resistance, reactance, voltage, powerFactor, phase}) {
      const cos = pf(powerFactor);
      const z = nonnegative(resistance, 'Resistance') * cos + nonnegative(reactance, 'Reactance') * Math.sqrt(1 - cos * cos);
      const n = factor(phase) === 1 ? 2 : Math.sqrt(3);
      const v = n * nonnegative(current, 'Current') * nonnegative(length, 'One-way length') / 1000 * z;
      return {v, percent: 100 * v / positive(voltage, 'Voltage')};
    },
    pipe({flow, velocity}) {
      const area = positive(flow, 'Water flow') / 1000 / positive(velocity, 'Water velocity');
      return {diameter: Math.sqrt(4 * area / Math.PI) * 1000, area};
    },
    boq({quantity, rate, waste, markup, tax}) {
      const qty = nonnegative(quantity, 'Quantity') * (1 + nonnegative(waste, 'Waste') / 100);
      const direct = qty * nonnegative(rate, 'Unit rate');
      const beforeTax = direct * (1 + nonnegative(markup, 'Markup') / 100);
      const taxAmount = beforeTax * nonnegative(tax, 'Tax') / 100;
      return {qty, direct, beforeTax, taxAmount, total: beforeTax + taxAmount};
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = calc;
  else root.MEPCalc = calc;
})(typeof globalThis !== 'undefined' ? globalThis : this);
