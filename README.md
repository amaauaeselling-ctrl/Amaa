# MEP SmartCalc

An AMAA open-source browser toolkit for preliminary MEP calculations. No account, installation, external dependencies or backend is required.

## Features

| Calculator | Purpose |
| --- | --- |
| Duct sizing | Round and rectangular duct geometry from airflow and velocity |
| Sensible air load | Airside sensible heat transfer in kW and TR |
| Circuit current | Single-phase and balanced three-phase AC input current |
| Voltage drop | Approximate steady-state voltage drop using conductor R and X |
| Water pipe geometry | Required pipe internal area and diameter from flow and velocity |
| BOQ line estimator | Quantity, unit rate, waste, markup and tax arithmetic |

Inputs and outputs include units, assumptions and limitations. Calculations stay in your browser.

## Run locally

Download or clone this repository. Open `index.html` in a browser. For a local web server, run `python -m http.server 8000` from the repository folder and visit http://localhost:8000. Clipboard support depends on browser security settings; HTTPS or localhost is recommended.

## Publish on GitHub Pages

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, and save. View the URL GitHub displays after deployment.

## Tests

With Node.js installed, run:

```sh
node test.js
```

## Calculation notes and references

- Duct and pipe geometry use the volumetric continuity relationship Q = A × v; dimensions are calculated from areas, not hydraulic or acoustic criteria.
- Airside sensible heat transfer uses Q̇ = ρ × airflow × cp × ΔT. See U.S. DOE report [Research and Development of a Ventilation-Integrated Comfort System](https://www1.eere.energy.gov/buildings/pdfs/78352.pdf).
- Circuit current uses the single-phase and balanced three-phase AC real-power equations; the entered power must be electrical input power.
- Voltage drop uses the circuit-dependent steady-state equations in the [Electrical Installation Guide](https://www.electrical-installation.org/enwiki/Calculation_of_voltage_drop_in_steady_load_conditions). The supplied example impedance is illustrative and must be replaced for real projects.
- BOQ quantities and cost use basic arithmetic. Tax defaults to zero and should be set by the user.

**Important:** This is an educational and preliminary estimating tool, not certified design software. It does not select cables, protective devices, nominal pipes, equipment or code-compliant ductwork. Verify all results and source data independently against local codes, design requirements and manufacturer data before construction, installation or procurement. No standards-compliance claim is made.

## Contributing

Open an issue with the calculator name, inputs, expected result, actual result, units and a reliable reference. Pull requests are welcome; include calculation tests and update formula notes for changes.

## Roadmap

- More unit conversions and documented reference examples
- Pressure loss calculations with documented assumptions
- Verified cable-sizing workflows with applicable standards and manufacturer data
- Multi-line BOQ and CSV exports

## License

MIT. See LICENSE.
