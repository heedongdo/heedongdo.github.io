'use strict';

// Data: spectral efficiency with the lens phases, the mirror (steering-only phase ramp), phases
// from a local optimizer started from the lens phases, and the capacity upper bound versus transmit
// power [dBm], for transmitter angles of 15 to 90 degrees in steps of 5. Setup of Fig. 10 of the
// paper: 300 GHz, 10 m hops, an 80 x 80 surface, a 4 x 4 transmit array 8 cm on a side, and a
// receive array 8 cm wide and 2 cm tall (8 x 2), 30 degrees off the surface's normal; exact
// spherical wavefronts.
const RISRATE = {"Pt":[-10.0,-9.5,-9.0,-8.5,-8.0,-7.5,-7.0,-6.5,-6.0,-5.5,-5.0,-4.5,-4.0,-3.5,-3.0,-2.5,-2.0,-1.5,-1.0,-0.5,0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,9.5,10.0],"15":{"proposed":[1.59,1.7,1.82,1.94,2.07,2.2,2.33,2.46,2.6,2.74,2.88,3.04,3.21,3.38,3.57,3.76,3.97,4.19,4.43,4.68,4.94,5.22,5.51,5.82,6.14,6.47,6.82,7.18,7.55,7.93,8.32,8.72,9.12,9.54,9.96,10.39,10.83,11.27,11.72,12.18,12.65],"upper":[2.13,2.32,2.52,2.74,2.97,3.21,3.47,3.75,4.04,4.34,4.66,4.98,5.33,5.68,6.04,6.42,6.81,7.2,7.61,8.02,8.44,8.87,9.31,9.75,10.19,10.65,11.1,11.56,12.03,12.51,13.0,13.51,14.03,14.56,15.1,15.66,16.22,16.8,17.41,18.04,18.69],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.14,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.41,0.46,0.51,0.56,0.61,0.67,0.74,0.8,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.52,1.63,1.75,1.87,1.99],"optimized":[1.61,1.72,1.84,1.96,2.08,2.21,2.33,2.46,2.6,2.78,2.99,3.21,3.44,3.67,3.91,3.92,4.13,4.37,4.63,4.91,5.21,5.51,5.84,6.17,6.52,6.85,7.26,7.69,8.13,8.6,9.08,9.57,10.08,10.61,11.14,11.69,12.24,12.81,13.39,13.97,14.56]},"20":{"proposed":[1.5,1.61,1.72,1.84,1.96,2.09,2.23,2.38,2.54,2.7,2.88,3.06,3.26,3.46,3.68,3.9,4.13,4.37,4.61,4.88,5.15,5.44,5.75,6.06,6.39,6.73,7.09,7.46,7.83,8.22,8.62,9.02,9.44,9.86,10.29,10.73,11.19,11.66,12.15,12.66,13.17],"upper":[1.96,2.14,2.33,2.53,2.75,2.98,3.23,3.49,3.76,4.05,4.36,4.67,5.0,5.34,5.7,6.06,6.44,6.83,7.22,7.63,8.04,8.46,8.89,9.33,9.77,10.22,10.67,11.13,11.59,12.05,12.53,13.02,13.53,14.07,14.63,15.22,15.84,16.48,17.15,17.84,18.56],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.14,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.52,1.63,1.75,1.87,1.99],"optimized":[1.51,1.62,1.73,1.85,1.96,2.09,2.23,2.38,2.55,2.74,2.95,3.16,3.38,3.61,3.84,4.08,4.33,4.59,4.86,5.15,5.45,5.77,6.11,6.47,6.84,7.22,7.61,8.01,8.42,8.84,9.26,9.7,10.13,10.58,11.03,11.49,11.82,12.38,12.95,13.53,14.14]},"25":{"proposed":[1.4,1.51,1.63,1.76,1.89,2.04,2.19,2.36,2.53,2.71,2.9,3.11,3.32,3.54,3.76,4.0,4.24,4.49,4.75,5.01,5.29,5.58,5.88,6.19,6.52,6.87,7.22,7.58,7.96,8.35,8.74,9.15,9.57,10.0,10.46,10.93,11.41,11.91,12.43,12.97,13.53],"upper":[1.79,1.95,2.13,2.32,2.52,2.74,2.97,3.22,3.48,3.75,4.04,4.34,4.66,4.99,5.33,5.68,6.05,6.43,6.81,7.21,7.61,8.03,8.45,8.88,9.31,9.75,10.2,10.65,11.12,11.6,12.11,12.64,13.19,13.77,14.38,15.01,15.67,16.36,17.07,17.8,18.55],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.75,1.87,1.99],"optimized":[1.4,1.51,1.63,1.76,1.89,2.04,2.19,2.36,2.53,2.71,2.9,3.11,3.32,3.54,3.77,4.01,4.26,4.51,4.78,5.06,5.37,5.7,6.05,6.41,6.77,7.15,7.54,7.94,8.35,8.76,9.19,9.62,10.08,10.54,11.03,11.53,12.04,12.56,12.98,13.6,14.23]},"30":{"proposed":[1.33,1.45,1.57,1.71,1.85,2.0,2.16,2.34,2.52,2.71,2.91,3.12,3.33,3.56,3.79,4.04,4.29,4.54,4.8,5.07,5.35,5.63,5.93,6.23,6.56,6.89,7.24,7.6,7.97,8.35,8.75,9.17,9.62,10.09,10.58,11.09,11.63,12.19,12.77,13.37,13.99],"upper":[1.63,1.78,1.95,2.12,2.31,2.51,2.73,2.96,3.21,3.47,3.74,4.03,4.33,4.65,4.97,5.32,5.67,6.03,6.41,6.79,7.19,7.6,8.01,8.43,8.86,9.29,9.74,10.21,10.69,11.19,11.72,12.28,12.87,13.48,14.12,14.78,15.47,16.19,16.92,17.68,18.46],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.75,1.87,2.0],"optimized":[1.33,1.45,1.57,1.71,1.85,2.0,2.16,2.34,2.52,2.71,2.91,3.12,3.33,3.56,3.79,4.04,4.29,4.54,4.8,5.07,5.35,5.63,5.97,6.33,6.69,7.07,7.45,7.85,8.26,8.69,9.14,9.6,10.08,10.57,11.08,11.6,12.13,12.67,13.22,13.78,14.35]},"35":{"proposed":[1.28,1.4,1.52,1.66,1.81,1.96,2.13,2.3,2.48,2.68,2.88,3.09,3.31,3.54,3.77,4.02,4.27,4.53,4.79,5.06,5.34,5.62,5.91,6.21,6.52,6.86,7.21,7.59,7.98,8.39,8.83,9.29,9.77,10.28,10.8,11.35,11.92,12.52,13.13,13.75,14.4],"upper":[1.5,1.63,1.79,1.95,2.12,2.31,2.52,2.73,2.97,3.21,3.47,3.74,4.03,4.34,4.65,4.98,5.32,5.67,6.04,6.41,6.8,7.2,7.6,8.02,8.44,8.87,9.32,9.79,10.29,10.8,11.35,11.92,12.52,13.15,13.8,14.48,15.18,15.91,16.66,17.42,18.21],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.62,0.68,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.76,1.88,2.0],"optimized":[1.28,1.4,1.52,1.66,1.81,1.96,2.13,2.3,2.48,2.68,2.88,3.09,3.31,3.54,3.77,4.02,4.27,4.53,4.79,5.06,5.34,5.62,5.91,6.21,6.53,6.87,7.23,7.62,8.02,8.45,8.9,9.38,9.88,10.4,10.94,11.51,12.09,12.7,13.32,13.96,14.52]},"40":{"proposed":[1.23,1.35,1.48,1.61,1.76,1.91,2.07,2.25,2.43,2.62,2.82,3.03,3.25,3.48,3.72,3.96,4.21,4.47,4.73,5.0,5.29,5.58,5.89,6.22,6.55,6.91,7.28,7.67,8.08,8.51,8.96,9.44,9.94,10.46,11.0,11.57,12.15,12.76,13.38,14.02,14.68],"upper":[1.38,1.51,1.65,1.8,1.97,2.14,2.34,2.54,2.76,2.99,3.24,3.5,3.78,4.07,4.37,4.69,5.02,5.36,5.71,6.08,6.46,6.84,7.24,7.65,8.06,8.5,8.95,9.42,9.91,10.43,10.98,11.55,12.16,12.79,13.44,14.13,14.83,15.56,16.31,17.08,17.87],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.62,0.68,0.74,0.81,0.88,0.96,1.05,1.13,1.23,1.32,1.43,1.53,1.64,1.76,1.88,2.0],"optimized":[1.23,1.35,1.48,1.61,1.76,1.91,2.07,2.25,2.43,2.62,2.82,3.03,3.25,3.48,3.72,3.96,4.21,4.47,4.73,5.0,5.29,5.58,5.89,6.22,6.55,6.91,7.28,7.67,8.09,8.54,9.01,9.51,10.03,10.57,11.13,11.71,12.31,12.93,13.57,14.22,14.89]},"45":{"proposed":[1.18,1.3,1.42,1.56,1.7,1.85,2.01,2.18,2.36,2.55,2.75,2.96,3.18,3.4,3.64,3.88,4.13,4.39,4.67,4.96,5.26,5.58,5.91,6.26,6.61,6.98,7.36,7.76,8.17,8.61,9.06,9.55,10.05,10.58,11.13,11.7,12.29,12.9,13.53,14.17,14.83],"upper":[1.28,1.41,1.54,1.68,1.84,2.0,2.18,2.38,2.59,2.81,3.04,3.29,3.56,3.84,4.13,4.44,4.76,5.09,5.43,5.79,6.16,6.54,6.93,7.33,7.74,8.17,8.61,9.08,9.57,10.08,10.63,11.2,11.8,12.43,13.08,13.76,14.46,15.19,15.93,16.7,17.49],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.62,0.68,0.74,0.81,0.88,0.96,1.05,1.13,1.23,1.32,1.43,1.53,1.64,1.76,1.88,2.0],"optimized":[1.18,1.3,1.42,1.56,1.7,1.85,2.01,2.18,2.36,2.55,2.75,2.96,3.18,3.4,3.64,3.88,4.13,4.39,4.67,4.96,5.26,5.58,5.91,6.26,6.61,6.98,7.36,7.76,8.17,8.62,9.1,9.61,10.13,10.68,11.24,11.83,12.44,13.06,13.71,14.37,15.04]},"50":{"proposed":[1.14,1.25,1.37,1.5,1.64,1.79,1.94,2.11,2.29,2.47,2.67,2.88,3.09,3.31,3.55,3.79,4.06,4.33,4.62,4.93,5.25,5.58,5.92,6.28,6.65,7.02,7.41,7.81,8.23,8.66,9.12,9.6,10.1,10.63,11.18,11.75,12.34,12.94,13.57,14.22,14.88],"upper":[1.2,1.32,1.45,1.59,1.73,1.9,2.07,2.26,2.46,2.67,2.9,3.14,3.4,3.67,3.96,4.26,4.57,4.9,5.24,5.59,5.95,6.33,6.71,7.11,7.51,7.93,8.37,8.83,9.31,9.81,10.35,10.91,11.5,12.11,12.76,13.43,14.12,14.84,15.58,16.34,17.12],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.62,0.68,0.74,0.81,0.88,0.96,1.05,1.13,1.23,1.32,1.43,1.53,1.64,1.76,1.88,2.0],"optimized":[1.14,1.25,1.37,1.5,1.64,1.79,1.94,2.11,2.29,2.47,2.67,2.88,3.09,3.31,3.55,3.79,4.06,4.33,4.62,4.93,5.25,5.58,5.92,6.28,6.65,7.02,7.41,7.81,8.23,8.66,9.14,9.64,10.17,10.71,11.28,11.87,12.48,13.1,13.74,14.4,15.08]},"55":{"proposed":[1.09,1.2,1.32,1.44,1.58,1.72,1.88,2.04,2.21,2.4,2.59,2.79,3.0,3.23,3.47,3.73,4.0,4.29,4.58,4.9,5.22,5.56,5.91,6.27,6.65,7.03,7.42,7.83,8.24,8.67,9.12,9.6,10.1,10.62,11.17,11.73,12.32,12.92,13.54,14.19,14.84],"upper":[1.14,1.25,1.38,1.51,1.65,1.81,1.97,2.16,2.35,2.56,2.78,3.02,3.27,3.53,3.81,4.11,4.41,4.73,5.07,5.41,5.77,6.14,6.52,6.91,7.31,7.73,8.16,8.61,9.08,9.57,10.09,10.64,11.22,11.83,12.46,13.12,13.8,14.51,15.24,16.0,16.78],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.62,0.68,0.74,0.81,0.88,0.96,1.05,1.13,1.23,1.32,1.43,1.53,1.64,1.76,1.88,2.0],"optimized":[1.09,1.2,1.32,1.44,1.58,1.72,1.88,2.04,2.21,2.4,2.59,2.79,3.0,3.23,3.47,3.73,4.0,4.29,4.58,4.9,5.22,5.56,5.91,6.27,6.65,7.03,7.42,7.83,8.24,8.67,9.14,9.63,10.15,10.7,11.26,11.84,12.45,13.07,13.71,14.37,15.04]},"60":{"proposed":[1.05,1.15,1.27,1.39,1.52,1.66,1.81,1.97,2.14,2.32,2.51,2.71,2.93,3.16,3.41,3.67,3.95,4.23,4.54,4.85,5.18,5.53,5.88,6.24,6.62,7.01,7.4,7.81,8.22,8.65,9.1,9.57,10.06,10.58,11.11,11.67,12.25,12.85,13.47,14.11,14.76],"upper":[1.09,1.2,1.32,1.44,1.58,1.73,1.9,2.07,2.26,2.46,2.68,2.91,3.16,3.41,3.69,3.98,4.28,4.59,4.92,5.26,5.62,5.98,6.36,6.74,7.14,7.55,7.97,8.42,8.88,9.36,9.87,10.41,10.98,11.57,12.2,12.85,13.52,14.22,14.94,15.69,16.47],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.62,0.68,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.76,1.87,2.0],"optimized":[1.05,1.15,1.27,1.39,1.52,1.66,1.81,1.97,2.14,2.32,2.51,2.71,2.93,3.16,3.41,3.67,3.95,4.23,4.54,4.85,5.18,5.53,5.88,6.24,6.62,7.01,7.4,7.81,8.22,8.65,9.1,9.59,10.1,10.64,11.2,11.78,12.38,12.99,13.63,14.29,14.97]},"65":{"proposed":[1.01,1.12,1.23,1.35,1.47,1.61,1.76,1.91,2.08,2.26,2.45,2.65,2.87,3.11,3.35,3.62,3.89,4.18,4.49,4.8,5.13,5.48,5.83,6.2,6.58,6.96,7.36,7.77,8.18,8.61,9.05,9.51,10.0,10.51,11.04,11.59,12.17,12.76,13.38,14.01,14.67],"upper":[1.05,1.16,1.27,1.39,1.53,1.67,1.83,2.0,2.19,2.38,2.6,2.82,3.06,3.32,3.58,3.87,4.16,4.47,4.8,5.13,5.48,5.84,6.22,6.6,6.99,7.39,7.82,8.25,8.71,9.18,9.69,10.22,10.77,11.36,11.97,12.61,13.28,13.97,14.69,15.44,16.22],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.75,1.87,2.0],"optimized":[1.01,1.12,1.23,1.35,1.47,1.61,1.76,1.91,2.08,2.26,2.45,2.65,2.87,3.11,3.35,3.62,3.89,4.18,4.49,4.8,5.13,5.48,5.83,6.2,6.58,6.96,7.36,7.77,8.18,8.61,9.05,9.52,10.03,10.56,11.12,11.69,12.28,12.9,13.53,14.19,14.88]},"70":{"proposed":[0.98,1.08,1.19,1.31,1.43,1.57,1.71,1.86,2.03,2.21,2.4,2.6,2.82,3.06,3.3,3.57,3.84,4.13,4.44,4.75,5.08,5.43,5.78,6.15,6.53,6.91,7.31,7.72,8.13,8.55,8.99,9.45,9.93,10.43,10.96,11.51,12.08,12.67,13.27,13.91,14.57],"upper":[1.02,1.12,1.23,1.35,1.48,1.63,1.78,1.95,2.13,2.32,2.53,2.75,2.99,3.24,3.5,3.78,4.07,4.38,4.7,5.03,5.38,5.74,6.1,6.48,6.87,7.27,7.69,8.12,8.57,9.04,9.53,10.06,10.61,11.18,11.79,12.42,13.08,13.77,14.48,15.23,16.01],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.75,1.87,1.99],"optimized":[0.98,1.08,1.19,1.31,1.43,1.57,1.71,1.86,2.03,2.21,2.4,2.6,2.82,3.06,3.3,3.57,3.84,4.13,4.44,4.75,5.08,5.43,5.78,6.15,6.53,6.91,7.31,7.72,8.13,8.55,8.99,9.45,9.95,10.48,11.03,11.6,12.19,12.79,13.43,14.09,14.77]},"75":{"proposed":[0.96,1.06,1.16,1.28,1.4,1.53,1.67,1.83,1.99,2.17,2.36,2.56,2.78,3.01,3.26,3.52,3.8,4.09,4.39,4.71,5.04,5.38,5.73,6.1,6.48,6.86,7.26,7.67,8.08,8.5,8.93,9.39,9.86,10.36,10.88,11.43,11.99,12.58,13.18,13.81,14.47],"upper":[1.0,1.1,1.2,1.32,1.45,1.59,1.74,1.91,2.09,2.28,2.48,2.7,2.93,3.18,3.44,3.71,4.0,4.31,4.62,4.95,5.3,5.65,6.02,6.39,6.78,7.18,7.59,8.02,8.47,8.93,9.42,9.93,10.48,11.05,11.65,12.28,12.93,13.61,14.32,15.07,15.84],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.15,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.75,1.87,1.99],"optimized":[0.96,1.06,1.16,1.28,1.4,1.53,1.67,1.83,1.99,2.17,2.36,2.56,2.78,3.01,3.26,3.52,3.8,4.09,4.39,4.71,5.04,5.38,5.73,6.1,6.48,6.86,7.26,7.67,8.08,8.5,8.93,9.39,9.88,10.4,10.95,11.51,12.1,12.7,13.34,13.99,14.68]},"80":{"proposed":[0.94,1.04,1.14,1.26,1.38,1.51,1.65,1.8,1.96,2.14,2.33,2.53,2.75,2.98,3.23,3.49,3.76,4.05,4.35,4.67,5.0,5.34,5.69,6.06,6.44,6.82,7.22,7.62,8.04,8.46,8.89,9.34,9.81,10.31,10.83,11.37,11.93,12.51,13.11,13.74,14.4],"upper":[0.98,1.08,1.19,1.3,1.43,1.57,1.72,1.88,2.05,2.24,2.45,2.66,2.89,3.14,3.4,3.67,3.96,4.26,4.57,4.9,5.24,5.59,5.96,6.33,6.72,7.11,7.52,7.95,8.39,8.86,9.34,9.85,10.39,10.95,11.55,12.17,12.82,13.5,14.21,14.95,15.73],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.14,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.53,1.64,1.75,1.87,1.99],"optimized":[0.94,1.04,1.14,1.26,1.38,1.51,1.65,1.8,1.96,2.14,2.33,2.53,2.75,2.98,3.23,3.49,3.76,4.05,4.35,4.67,5.0,5.34,5.69,6.06,6.44,6.82,7.22,7.62,8.04,8.46,8.89,9.34,9.83,10.34,10.88,11.45,12.03,12.63,13.26,13.92,14.6]},"85":{"proposed":[0.93,1.03,1.13,1.24,1.37,1.5,1.63,1.78,1.95,2.12,2.31,2.52,2.73,2.96,3.21,3.47,3.74,4.03,4.33,4.65,4.98,5.32,5.67,6.03,6.41,6.8,7.19,7.6,8.01,8.43,8.86,9.31,9.78,10.27,10.79,11.33,11.89,12.47,13.07,13.69,14.35],"upper":[0.97,1.07,1.17,1.29,1.42,1.55,1.7,1.86,2.04,2.22,2.42,2.64,2.87,3.11,3.37,3.64,3.93,4.23,4.54,4.87,5.21,5.56,5.92,6.29,6.68,7.07,7.48,7.91,8.35,8.81,9.29,9.8,10.33,10.9,11.49,12.11,12.76,13.43,14.14,14.88,15.66],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.14,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.81,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.52,1.64,1.75,1.87,1.99],"optimized":[0.93,1.03,1.13,1.24,1.37,1.5,1.63,1.78,1.95,2.12,2.31,2.52,2.73,2.96,3.21,3.47,3.74,4.03,4.33,4.65,4.98,5.32,5.67,6.03,6.41,6.8,7.19,7.6,8.01,8.43,8.86,9.31,9.79,10.31,10.84,11.4,11.98,12.59,13.22,13.87,14.55]},"90":{"proposed":[0.93,1.03,1.13,1.24,1.36,1.49,1.63,1.78,1.94,2.12,2.31,2.51,2.73,2.96,3.2,3.46,3.73,4.02,4.32,4.64,4.97,5.31,5.66,6.03,6.4,6.79,7.18,7.59,8.0,8.42,8.85,9.3,9.77,10.26,10.77,11.31,11.87,12.45,13.05,13.68,14.33],"upper":[0.97,1.06,1.17,1.29,1.41,1.55,1.7,1.86,2.03,2.22,2.42,2.63,2.86,3.1,3.36,3.63,3.92,4.22,4.53,4.86,5.19,5.55,5.91,6.28,6.67,7.06,7.47,7.89,8.33,8.79,9.27,9.78,10.32,10.88,11.47,12.09,12.74,13.41,14.12,14.86,15.63],"mirror":[0.04,0.05,0.05,0.06,0.07,0.07,0.08,0.09,0.1,0.12,0.13,0.14,0.16,0.18,0.2,0.22,0.25,0.28,0.31,0.34,0.38,0.42,0.46,0.51,0.56,0.61,0.67,0.74,0.8,0.88,0.96,1.04,1.13,1.22,1.32,1.42,1.52,1.63,1.75,1.87,1.99],"optimized":[0.93,1.03,1.13,1.24,1.36,1.49,1.63,1.78,1.94,2.12,2.31,2.51,2.73,2.96,3.2,3.46,3.73,4.02,4.32,4.64,4.97,5.31,5.66,6.03,6.4,6.79,7.18,7.59,8.0,8.42,8.85,9.3,9.78,10.29,10.83,11.39,11.97,12.57,13.2,13.86,14.54]}};

// Explainer widgets for "Line-of-sight MIMO via intelligent reflecting surface". Each canvas is
// drawn in a fixed logical coordinate system (data-w × data-h, or data-nw × data-nh on narrow
// screens) and scaled to its displayed width. Math labels are HTML spans over the canvas.

const $ = (selector, root = document) => root.querySelector(selector);
const C = { fg: '#202825', mut: '#5d6964', line: '#d7dcd3', acc: '#005f59' };
const TAU = 2 * Math.PI;
const DEG = Math.PI / 180;
const FONT = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
const tex = String.raw;

/* ---------- canvas helpers ---------- */

function prep(canvas) {
  const g = canvas.getContext('2d');
  const holder = canvas.closest('.irs-overlay');
  let width = -1;
  g.fit = () => {
    const now = canvas.clientWidth;
    if (now === width) return;
    width = now;
    g.narrow = Boolean(canvas.dataset.nw) && now > 0 && now < Number(canvas.dataset.nb || 560);
    g.W = Number(g.narrow ? canvas.dataset.nw : canvas.dataset.w);
    g.H = Number(g.narrow ? canvas.dataset.nh : canvas.dataset.h);
    canvas.style.aspectRatio = `${g.W} / ${g.H}`;
    const shown = now || g.W;
    const density = window.devicePixelRatio || 1;
    const scale = shown / g.W;
    canvas.width = Math.round(shown * density);
    canvas.height = Math.round(shown * g.H / g.W * density);
    g.setTransform(density * scale, 0, 0, density * scale, 0, 0);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (holder) holder.style.setProperty('--irs-scale', scale);
  };
  g.fit();
  return g;
}
function path(g, points, close) {
  g.beginPath();
  points.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  if (close) g.closePath();
}
function line(g, a, b, color, width, dash) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width || 1;
  if (dash) g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.restore();
}
function stroke(g, points, color, width, dash) {
  g.save();
  path(g, points);
  g.strokeStyle = color;
  g.lineWidth = width || 1;
  if (dash) g.setLineDash(dash);
  g.stroke();
  g.restore();
}
function dot(g, p, radius, fill, edge, width) {
  g.beginPath();
  g.arc(p[0], p[1], radius, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (edge) { g.strokeStyle = edge; g.lineWidth = width || 1; g.stroke(); }
}
function text(g, value, x, y, o = {}) {
  g.save();
  g.font = `${o.w || ''} ${o.size || 14}px ${FONT}`;
  g.fillStyle = o.col || C.fg;
  g.textAlign = o.al || 'center';
  g.textBaseline = o.bl || 'middle';
  if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.fillText(value, 0, 0); } else g.fillText(value, x, y);
  g.restore();
}
function arrowHead(g, tip, from, color, size = 10) {
  const t = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  path(g, [tip, [tip[0] - size * Math.cos(t - 0.42), tip[1] - size * Math.sin(t - 0.42)], [tip[0] - size * Math.cos(t + 0.42), tip[1] - size * Math.sin(t + 0.42)]], true);
  g.fillStyle = color;
  g.fill();
}
// A dimension line with arrowheads at both ends.
function span(g, a, b, color) {
  line(g, a, b, color, 1.4);
  arrowHead(g, a, b, color, 8);
  arrowHead(g, b, a, color, 8);
}
// Axes: frame ticks and grid. o = { x0, x1, y0, y1, xr, yr, xt, yt, yl }
function axes(g, o) {
  const X = (v) => o.x0 + (v - o.xr[0]) / (o.xr[1] - o.xr[0]) * (o.x1 - o.x0);
  const Y = (v) => o.y0 - (v - o.yr[0]) / (o.yr[1] - o.yr[0]) * (o.y0 - o.y1);
  for (const v of o.yt || []) {
    line(g, [o.x0, Y(v)], [o.x1, Y(v)], v === o.yr[0] ? C.fg : C.line, 1);
    text(g, String(v), o.x0 - 8, Y(v), { size: 13, al: 'right', col: C.mut });
  }
  line(g, [o.x0, o.y0], [o.x0, o.y1], C.fg, 1);
  for (const v of o.xt || []) {
    line(g, [X(v), o.y0], [X(v), o.y0 + 5], C.fg, 1);
    text(g, String(v), X(v), o.y0 + 17, { size: 13, col: C.mut });
  }
  if (o.yl) text(g, o.yl, o.x0 - 40, (o.y0 + o.y1) / 2, { size: 14, rot: -Math.PI / 2 });
  return { X, Y };
}

// Math labels over a canvas. defs: { key: [tex, class] }. Each label gets .at(x, y) in logical units.
function labels(canvas, defs) {
  const holder = canvas.closest('.irs-overlay');
  const out = {};
  for (const [key, [content, cls]] of Object.entries(defs)) {
    const el = document.createElement('span');
    el.className = `irs-label ${cls || ''}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = content;
    holder.append(el);
    el.at = (g, x, y, show = true) => {
      el.hidden = !show;
      el.style.left = `${(100 * x) / g.W}%`;
      el.style.top = `${(100 * y) / g.H}%`;
    };
    el.num = el.querySelector('.irs-num');
    out[key] = el;
  }
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([holder]);
  return out;
}

// A slider with its <output>; format turns the value into the shown text.
function slider(id, format, onInput) {
  const input = $(`#${id}`);
  const output = $(`#${id}-value`);
  const sync = () => {
    if (!output) return;
    output.textContent = format(Number(input.value));
    input.setAttribute('aria-valuetext', output.textContent);
  };
  sync();
  input.addEventListener('input', () => { sync(); onInput(); });
  return () => Number(input.value);
}

/* ---------- drawing loop, only for widgets on screen ---------- */

const widgets = [];
function register(element, draw, animated = () => false) {
  const widget = { element, draw, animated, visible: false, dirty: true };
  widgets.push(widget);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { widget.visible = entry.isIntersecting; if (widget.visible) widget.dirty = true; }).observe(element);
  } else widget.visible = true;
  return widget;
}
let lastTime = performance.now();
let clock = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  clock += dt;
  for (const widget of widgets) {
    if (!widget.visible) continue;
    if (widget.animated() || widget.dirty) {
      widget.dirty = false;
      widget.draw();
    }
  }
  requestAnimationFrame(frame);
}
window.addEventListener('resize', () => { for (const widget of widgets) widget.dirty = true; });

/* ---------- shared: two transmit antennas, as the receiver sees them ---------- */

const LAM = 1e-3; // wavelength at 300 GHz [m]
const sinc = (x) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
const BLUE = [47, 95, 134];
const RED = [181, 73, 43];
const rgb = (c, a = 1) => `rgba(${c.join(', ')}, ${a})`;
const ANT = [-0.01, 0.01]; // the two transmit antennas, 2 cm apart [m]
const count = (n) => (n < 1.05 ? '≈ 1 spot' : `≈ ${n >= 10 ? Math.round(n).toLocaleString('en-US') : n.toFixed(1)} spots`);
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// One grid cell per resolvable spot, if the cells are large enough to see.
function spots(g, x, y, S, cell) {
  if (cell < 5) return;
  const n = Math.floor(S / cell / 2);
  for (let k = -n; k <= n; k += 1) {
    const p = S / 2 + k * cell;
    if (p <= 0 || p >= S) continue;
    line(g, [x + p, y], [x + p, y + S], 'rgba(0, 95, 89, 0.35)', 0.8);
    line(g, [x, y + p], [x + S, y + p], 'rgba(0, 95, 89, 0.35)', 0.8);
  }
}

// The transmit aperture of side L, drawn as a square of side S at (x, y), as the receiver sees
// it: each antenna smeared over a spot of width del, with one grid cell per spot.
const NB = 120;
const tile = document.createElement('canvas');
tile.width = NB;
tile.height = NB;
function aperture(g, x, y, S, L, del) {
  const tg = tile.getContext('2d');
  const img = tg.createImageData(NB, NB);
  const cut = (a) => Array.from({ length: NB }, (_, i) => sinc((-L / 2 + (L * (i + 0.5)) / NB - a) / del) ** 2);
  const fy = cut(0);
  const f1 = cut(ANT[0]);
  const f2 = cut(ANT[1]);
  for (let j = 0; j < NB; j += 1) {
    for (let i = 0; i < NB; i += 1) {
      const a = 0.85 * f1[i] * fy[j];
      const b = 0.85 * f2[i] * fy[j];
      const o = 4 * (j * NB + i);
      for (let c = 0; c < 3; c += 1) img.data[o + c] = 255 * (1 - a * (1 - BLUE[c] / 255)) * (1 - b * (1 - RED[c] / 255));
      img.data[o + 3] = 255;
    }
  }
  tg.putImageData(img, 0, 0);
  g.save();
  g.imageSmoothingEnabled = true;
  g.drawImage(tile, x, y, S, S);
  g.restore();
  spots(g, x, y, S, (del / L) * S);
  g.strokeStyle = C.mut;
  g.lineWidth = 1;
  g.strokeRect(x, y, S, S);
  ANT.forEach((a, n) => {
    const p = [x + S / 2 + (a / L) * S, y + S / 2];
    dot(g, p, 4.5, null, '#fff', 2.6);
    dot(g, p, 4.5, null, rgb(n ? RED : BLUE), 1.3);
  });
}

// The surface, edge on: a thin band.
function band(g, x, y0, y1) {
  g.fillStyle = 'rgba(0, 95, 89, 0.16)';
  g.fillRect(x - 4, y0, 8, y1 - y0);
  g.strokeStyle = C.acc;
  g.lineWidth = 1.4;
  g.strokeRect(x - 4, y0, 8, y1 - y0);
}

/* ---------- 1. line of sight: the receiver resolves spots of width lambda D / L ---------- */

function dofWidget() {
  const canvas = $('#irs-dof');
  const g = prep(canvas);
  const L = 0.2;
  const widget = register(canvas, draw);
  const dist = (v) => 40 ** (v / 1000);
  const dIn = slider('irs-dof-d', (v) => `${dist(v) < 10 ? dist(v).toFixed(1) : Math.round(dist(v))} m`, () => { widget.dirty = true; });
  const lab = labels(canvas, { spot: [tex`spot \(\lambda D/L_{\mathrm r}={}\)<span class="irs-num"></span>`] });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const D = dist(dIn());
    const del = (LAM * D) / L;
    const P = g.narrow ? { x: 120, y: 50, S: 220 } : { x: 46, y: 50, S: 200 };
    aperture(g, P.x, P.y, P.S, L, del);
    text(g, count((L / del) ** 2), P.x + P.S / 2, P.y - 22, { size: 15, col: C.acc, w: 650 });
    text(g, 'transmit aperture, as the receiver sees it', P.x + P.S / 2, P.y + P.S + 22, { size: 14 });

    // How strongly each antenna is picked up, focusing along the line through them.
    const F = g.narrow ? { x0: 50, x1: 430, y0: 490, y1: 372 } : { x0: 360, x1: 690, y0: 212, y1: 72 };
    const X = (cm) => F.x0 + ((cm + 5) / 10) * (F.x1 - F.x0);
    const Y = (v) => F.y0 - v * (F.y0 - F.y1);
    ANT.forEach((a, n) => {
      const pts = [];
      for (let k = 0; k <= 400; k += 1) {
        const cm = -5 + k / 40;
        pts.push([X(cm), Y(sinc((cm / 100 - a) / del) ** 2)]);
      }
      path(g, [[X(-5), F.y0], ...pts, [X(5), F.y0]], true);
      g.fillStyle = rgb(n ? RED : BLUE, 0.1);
      g.fill();
      stroke(g, pts, rgb(n ? RED : BLUE), 2.2);
    });
    line(g, [F.x0, F.y0], [F.x1, F.y0], C.fg, 1);
    line(g, [F.x0, F.y0], [F.x0, F.y1], C.fg, 1);
    for (const cm of [-4, -2, 0, 2, 4]) {
      line(g, [X(cm), F.y0], [X(cm), F.y0 + 5], C.fg, 1);
      text(g, String(cm), X(cm), F.y0 + 17, { size: 13, col: C.mut });
    }
    text(g, 'position on the transmit aperture [cm]', (F.x0 + F.x1) / 2, F.y0 + 40, { size: 14 });
    text(g, 'picked up', F.x0 - 16, (F.y0 + F.y1) / 2, { size: 14, rot: -Math.PI / 2 });
    const cm = 100 * del;
    lab.spot.num.textContent = `${cm < 1 ? cm.toFixed(2) : cm.toFixed(1)} cm`;
    lab.spot.at(g, (F.x0 + F.x1) / 2, F.y1 - 30);
  }
}

/* ---------- 2. the geometry in 3D, lined up on one axis ---------- */

const TX_FILL = '#d5d8dd';
const TX_EDGE = '#6a707a';
const RX_FILL = 'rgba(0, 95, 89, 0.3)';
const PSI = 30; // in the last figure, the receiver's angle off the surface's normal [deg]

const seg = (x1, y1, x2, y2, col, w = 2.4, op = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
const bandSvg = (x) => `<rect x="${x - 2}" y="6" width="4" height="28" fill="rgba(0,95,89,.2)" stroke="${C.acc}" stroke-width="1.2"/>`;
const raySvg = (d) => `<path d="${d}" fill="none" stroke="${C.mut}" stroke-width="1" stroke-dasharray="2 2"/>`;
const svg56 = (body) => `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true">${body}</svg>`;
const GEO_SVG = [
  svg56(`${raySvg('M12 30L44 20L16 7')}${bandSvg(44)}${seg(10.5, 25.2, 13.5, 34.8, C.fg)}${seg(14.5, 10.2, 17.5, 3.8, C.fg)}`),
  svg56(`${raySvg('M12 30L44 20L16 7')}${bandSvg(44)}${seg(10.5, 25.2, 13.5, 34.8, C.fg, 2.4, 0.25)}${seg(14.5, 10.2, 17.5, 3.8, C.fg, 2.4, 0.25)}${seg(12, 25.2, 12, 34.8, TX_EDGE, 3)}${seg(16, 3.8, 16, 10.2, C.acc, 3)}`),
  svg56(`${raySvg('M6 20L50 20')}${bandSvg(28)}${seg(6, 15.2, 6, 24.8, TX_EDGE, 3)}${seg(50, 16.8, 50, 23.2, C.acc, 3)}`),
];

// A perspective camera that orbits the vertical axis (yaw) and looks down at a fixed pitch.
// World: x along the surface, y up, z along the surface's normal, toward the ends.
function camera(yaw, pitch, dist, k, cx, cy) {
  const cw = Math.cos(yaw);
  const sw = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return (p) => {
    const x = cw * p[0] + sw * p[2];
    const z = -sw * p[0] + cw * p[2];
    const depth = dist - (sp * p[1] + cp * z);
    const s = (k * dist) / depth;
    return [cx + s * x, cy - s * (cp * p[1] - sp * z), depth];
  };
}

function geoWidget() {
  const canvas = $('#irs-geo');
  const g = prep(canvas);
  const steps = ['placed', 'effective', 'axis'];
  const pick = setPicker('#irs-geo-step', [['placed', 'as placed', GEO_SVG[0]], ['effective', 'effective apertures', GEO_SVG[1]], ['axis', 'on one axis', GEO_SVG[2]]]);
  let s = steps.indexOf(pick.value);
  let goal = s;
  let last = 0;
  const widget = register(canvas, draw, () => s !== goal);
  pick.addEventListener('change', () => {
    goal = steps.indexOf(pick.value);
    if (REDUCED) s = goal;
    last = performance.now();
    widget.dirty = true;
  });
  const lab = labels(canvas, { d1: [tex`\(D_1\)`], d2: [tex`\(D_2\)`] });

  // The scene: hops D1 and D2, the transmitter alpha and the receiver psi off the normal,
  // both facing the surface; arrays drawn enlarged.
  const D1 = 5;
  const D2 = 6;
  const al = 30 * DEG;
  const ps = 45 * DEG;
  const HS = 1.2; // half side of the surface
  const ST = 1.0; // side of the transmit array
  const SR = 0.7; // side of the receive array
  const FLOOR = -HS;

  // Turn the view by dragging sideways; on touch screens vertical drags still scroll the page.
  let yaw = 0; // the reader's turn, on top of the view each step sets
  let grab = null;
  let turned = false;
  canvas.addEventListener('pointerdown', (e) => {
    grab = { id: e.pointerId, x: e.clientX, yaw };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-grabbing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    yaw = grab.yaw + ((e.clientX - grab.x) / canvas.getBoundingClientRect().width) * 1.5 * Math.PI;
    turned = true;
    widget.dirty = true;
  });
  const release = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    canvas.classList.remove('is-grabbing');
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    yaw += step * 6 * DEG;
    turned = true;
    widget.dirty = true;
  });

  const add = (a, b, t = 1) => [a[0] + t * b[0], a[1] + t * b[1], a[2] + t * b[2]];
  const rect = (c, h, w, ht) => [add(add(c, h, -w / 2), [0, -ht / 2, 0]), add(add(c, h, w / 2), [0, -ht / 2, 0]), add(add(c, h, w / 2), [0, ht / 2, 0]), add(add(c, h, -w / 2), [0, ht / 2, 0])];

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const now = performance.now();
    if (s !== goal) {
      const v = Math.min(0.05, (now - last) / 1000);
      s = goal > s ? Math.min(goal, s + v) : Math.max(goal, s - v);
    }
    last = now;
    const proj = ease(clamp01(s));
    const swing = clamp01(s - 1);
    // The view: nearly in front of the surface, then from the side once the arrays share the axis.
    const e = ease(swing);
    const P = camera(yaw - (22 + 18 * e) * DEG, (24 - 4 * e) * DEG, 30, g.narrow ? 33 : 52, g.W / 2, (g.narrow ? 84 : 100) + 14 * e);
    const flip = ease(clamp01(2 * swing)); // unfold the reflection
    const turn = ease(clamp01(2 * swing - 1)); // then steer both ends onto the axis

    // Where things are.
    const T0 = [-D1 * Math.sin(al), 0, D1 * Math.cos(al)];
    const R0 = [D2 * Math.sin(ps), 0, D2 * Math.cos(ps)];
    const hT = [Math.cos(al), 0, Math.sin(al)];
    const hR = [Math.cos(ps), 0, -Math.sin(ps)];
    const a = al * (1 - turn);
    const Tc = [-D1 * Math.sin(a), 0, D1 * Math.cos(a)];
    const b = ps * (1 - turn);
    const Rc = turn > 0 ? [D2 * Math.sin(b), 0, -D2 * Math.cos(b)] : [R0[0], 0, R0[2] * (1 - 2 * flip)];
    const O = [0, 0, 0];

    const seg3 = (p, q, col, w, dash, alpha = 1) => {
      if (alpha <= 0) return;
      g.save();
      g.globalAlpha = alpha;
      line(g, P(p), P(q), col, w, dash);
      g.restore();
    };
    const fillPoly = (pts, fill, edge, w, alpha = 1) => {
      if (alpha <= 0) return;
      g.save();
      g.globalAlpha = alpha;
      path(g, pts.map(P), true);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (edge) { g.strokeStyle = edge; g.lineWidth = w; g.stroke(); }
      g.restore();
    };

    // Floor: a round patch of grid, so that it looks the same from every side.
    const RF = 6.2;
    for (let i = -6; i <= 6; i += 1) {
      const h = Math.sqrt(RF * RF - i * i);
      seg3([i, FLOOR, -h], [i, FLOOR, h], 'rgba(32, 40, 37, 0.08)', 1);
      seg3([-h, FLOOR, i], [h, FLOOR, i], 'rgba(32, 40, 37, 0.08)', 1);
    }
    // The surface's normal, and behind the surface the rest of the axis.
    seg3(O, [0, 0, 6.5], C.mut, 1, [2, 4], 0.7);
    seg3(O, [0, 0, -6.8], C.mut, 1, [2, 4], 0.7 * turn);
    // Posts down to the floor, to place the ends.
    seg3(Tc, [Tc[0], FLOOR, Tc[2]], C.mut, 1, [2, 3], 0.6);
    seg3(Rc, [Rc[0], FLOOR, Rc[2]], C.mut, 1, [2, 3], 0.6);
    // The path through the center of the surface.
    seg3(Tc, O, C.mut, 1.3, [5, 4]);
    seg3(O, Rc, C.mut, 1.3, [5, 4]);

    // Solid things, far to near.
    const items = [];
    const surf = rect(O, [1, 0, 0], 2 * HS, 2 * HS);
    items.push({ pts: surf, paint: () => {
      fillPoly(surf, 'rgba(0, 95, 89, 0.12)', null);
      for (let k = 1; k < 8; k += 1) {
        const u = -HS + (2 * HS * k) / 8;
        seg3([u, -HS, 0], [u, HS, 0], 'rgba(0, 95, 89, 0.3)', 0.8);
        seg3([-HS, u, 0], [HS, u, 0], 'rgba(0, 95, 89, 0.3)', 0.8);
      }
      fillPoly(surf, null, C.acc, 1.6);
    } });
    const array = (c, h, side, alpha) => {
      const pts = rect(c, h, side, side);
      items.push({ pts, paint: () => {
        fillPoly(pts, 'rgba(255, 255, 255, 0.85)', C.fg, 2, alpha);
        g.save();
        g.globalAlpha = alpha;
        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            const q = P(add(add(c, h, ((i - 1.5) / 4) * side), [0, ((j - 1.5) / 4) * side, 0]));
            dot(g, q, 1.8, C.fg);
          }
        }
        g.restore();
      } });
    };
    array(T0, hT, ST, (1 - 0.75 * proj) * (1 - turn));
    array(R0, hR, SR, (1 - 0.75 * proj) * (1 - flip));
    // Effective apertures: here, the arrays projected along the normal onto planes parallel
    // to the surface.
    if (proj > 0) {
      const et = rect(Tc, [1, 0, 0], ST * Math.cos(al), ST);
      const er = rect(Rc, [1, 0, 0], SR * Math.cos(ps), SR);
      items.push({ pts: et, paint: () => fillPoly(et, TX_FILL, TX_EDGE, 1.8, proj) });
      items.push({ pts: er, paint: () => fillPoly(er, RX_FILL, C.acc, 1.8, proj) });
    }
    for (const it of items) it.depth = it.pts.reduce((sum, p) => sum + P(p)[2], 0) / it.pts.length;
    items.sort((p, q) => q.depth - p.depth);
    for (const it of items) it.paint();

    // Projection lines from the corners of each array to its effective aperture.
    if (proj > 0) {
      for (const p of rect(T0, hT, ST, ST)) seg3(p, [p[0], p[1], T0[2]], C.mut, 1, [3, 3], proj * (1 - turn));
      for (const p of rect(R0, hR, SR, SR)) seg3(p, [p[0], p[1], R0[2]], C.mut, 1, [3, 3], proj * (1 - flip));
    }

    // Labels.
    const above = (c, side) => P([c[0], side / 2 + 0.38, c[2]]);
    const lt = above(Tc, ST);
    const lr = above(Rc, SR);
    text(g, 'Tx', lt[0], lt[1], { size: 14 });
    text(g, 'Rx', lr[0], lr[1], { size: 14 });
    const ls = P([0, HS + 0.38, 0]);
    text(g, 'surface', ls[0], ls[1], { size: 13, col: C.mut });
    // Hop lengths beside the middle of each hop, on the upper side of its line.
    const beside = (el, c) => {
      const p = P([c[0] / 2, 0, c[2] / 2]);
      const q = P(c);
      const o = P(O);
      let nx = -(q[1] - o[1]);
      let ny = q[0] - o[0];
      const len = Math.hypot(nx, ny) || 1;
      nx /= len;
      ny /= len;
      if (ny > 0.2 || (Math.abs(ny) <= 0.2 && nx < 0)) { nx = -nx; ny = -ny; }
      el.at(g, p[0] + 15 * nx, p[1] + 15 * ny);
    };
    beside(lab.d1, Tc);
    beside(lab.d2, Rc);
    if (!turned) text(g, 'drag to turn the view', 14, 16, { size: 13, col: C.mut, al: 'left' });
  }
}

/* ---------- 3. the phase of each element, set by the length of its path ---------- */

function phaseWidget() {
  const canvas = $('#irs-phase');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  // Units of the drawing: depth u from the surface, v across it, z up; wavelength exaggerated.
  const Y = 1.3;
  const Z = 0.8;
  const lam = 0.2;
  const ends = { t: [2.2, -0.9], r: [1.5, 0.75] };
  const lim = { u: [0.3, 3], v: [-1.4, 1.4] };
  const PV = 200;
  const PZ = 124;
  const off = document.createElement('canvas');
  off.width = PZ;
  off.height = PV;
  let key = '';
  let drag = null;
  let moved = false;
  const view = () => (g.narrow ? { hx: 290, yc: 140, s: 80 } : { hx: 450, yc: 180, s: 110 });
  const scr = (p, V) => [V.hx - p[0] * V.s, V.yc + p[1] * V.s];
  const clampTo = (x, [a, b]) => Math.max(a, Math.min(b, x));

  // Drag either end; on touch screens the page scrolls unless the touch starts on one.
  const logical = (e) => {
    const box = canvas.getBoundingClientRect();
    return [((e.clientX - box.left) * g.W) / box.width, ((e.clientY - box.top) * g.H) / box.height];
  };
  const handleAt = (p) => {
    const V = view();
    let best = null;
    let bd = g.narrow ? 40 : 30;
    for (const name of ['t', 'r']) {
      const q = scr(ends[name], V);
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < bd) { bd = d; best = name; }
    }
    return best;
  };
  const moveTo = (p) => {
    const V = view();
    ends[drag.name] = [clampTo((V.hx - p[0]) / V.s, lim.u), clampTo((p[1] - V.yc) / V.s, lim.v)];
    moved = true;
    widget.dirty = true;
  };
  canvas.addEventListener('pointerdown', (e) => {
    const name = handleAt(logical(e));
    if (!name) return;
    drag = { name, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
    widget.dirty = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.id) moveTo(logical(e));
    else if (e.pointerType === 'mouse') canvas.style.cursor = handleAt(logical(e)) ? 'grab' : '';
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    canvas.style.cursor = '';
    widget.dirty = true;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('touchstart', (e) => { if (handleAt(logical(e.touches[0]))) e.preventDefault(); }, { passive: false });
  // Keys: arrows move the receiver; with Shift, the transmitter.
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const name = e.shiftKey ? 't' : 'r';
    ends[name] = [clampTo(ends[name][0] + step[0], lim.u), clampTo(ends[name][1] + step[1], lim.v)];
    moved = true;
    widget.dirty = true;
  });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const V = view();
    const t = ends.t;
    const r = ends.r;
    if (key !== `${t}|${r}`) {
      key = `${t}|${r}`;
      const og = off.getContext('2d');
      const img = og.createImageData(PZ, PV);
      for (let j = 0; j < PV; j += 1) {
        const v = -Y + (2 * Y * (j + 0.5)) / PV;
        for (let i = 0; i < PZ; i += 1) {
          const z = Z - (2 * Z * (i + 0.5)) / PZ;
          const len = Math.hypot(t[0], v - t[1], z) + Math.hypot(r[0], v - r[1], z);
          const c = (1 + Math.cos((TAU * len) / lam)) / 2;
          const o = 4 * (j * PZ + i);
          img.data[o] = 255 - c * 255;
          img.data[o + 1] = 255 - c * (255 - 95);
          img.data[o + 2] = 255 - c * (255 - 89);
          img.data[o + 3] = 255;
        }
      }
      og.putImageData(img, 0, 0);
    }

    // Top view: the surface edge on, with three of the paths.
    const marks = [-0.85, 0.05, 0.9];
    for (const v of marks) {
      const q = scr([0, v], V);
      line(g, scr(t, V), q, C.mut, 1.2, [5, 4]);
      line(g, q, scr(r, V), C.mut, 1.2, [5, 4]);
    }
    band(g, V.hx, V.yc - Y * V.s, V.yc + Y * V.s);
    for (const v of marks) dot(g, scr([0, v], V), 3.5, '#fff', C.fg, 1.2);

    // The surface face on, swung open about its edge, shaded by phase.
    const px = V.hx + 10;
    const pw = 2 * Z * V.s;
    const py = V.yc - Y * V.s;
    const ph = 2 * Y * V.s;
    g.drawImage(off, px, py, pw, ph);
    g.strokeStyle = C.acc;
    g.lineWidth = 2;
    g.strokeRect(px, py, pw, ph);
    text(g, 'surface, face on', px + pw / 2, py - 15, { size: 13, col: C.mut });

    // The two ends, with a ring that marks them as draggable.
    for (const [name, label] of [['t', 'Tx'], ['r', 'Rx']]) {
      const q = scr(ends[name], V);
      g.save();
      g.setLineDash([3, 3]);
      dot(g, q, 17, null, drag && drag.name === name ? C.acc : C.mut, 1.2);
      g.restore();
      g.fillStyle = C.fg;
      g.fillRect(q[0] - 7, q[1] - 7, 14, 14);
      text(g, label, q[0] - 24, q[1], { size: 14, al: 'right' });
    }
    if (!moved) text(g, 'drag Tx or Rx', 18, 18, { size: 13, col: C.mut, al: 'left' });
  }
}

/* ---------- 4. mirror or lens: what the receiver resolves ---------- */

function setPicker(selector, options) {
  const el = $(selector);
  el.value = el.dataset.value;
  el.innerHTML = options.map(([value, label, svg]) => `<button type="button" role="radio" data-value="${value}">${svg}<span>${label}</span></button>`).join('');
  const buttons = [...el.querySelectorAll('button')];
  const mark = () => buttons.forEach((b) => {
    const on = b.dataset.value === el.value;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  const choose = (b, focus) => {
    if (focus) b.focus();
    if (b.dataset.value === el.value) return;
    el.value = b.dataset.value;
    mark();
    el.dispatchEvent(new Event('change'));
  };
  mark();
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]);
  el.addEventListener('click', (event) => { const b = event.target.closest('button'); if (b) choose(b); });
  el.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const i = buttons.findIndex((b) => b.dataset.value === el.value);
    choose(buttons[(i + step + buttons.length) % buttons.length], true);
  });
  return el;
}

const MIRROR_SVG = `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true"><line x1="40" y1="4" x2="40" y2="36" stroke="${C.acc}" stroke-width="3"/><path d="M6 8L40 20L6 32" fill="none" stroke="${C.fg}" stroke-width="1.6"/></svg>`;
const LENS_SVG = `<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true"><path d="M28 3Q35 20 28 37Q21 20 28 3Z" fill="rgba(0,95,89,.25)" stroke="${C.acc}" stroke-width="1.6"/><path d="M4 9L28 12L52 31M4 31L28 28L52 9" fill="none" stroke="${C.fg}" stroke-width="1.6"/></svg>`;

function lensWidget() {
  const canvas = $('#irs-lens');
  const g = prep(canvas);
  const D1 = 4;
  const D2 = 6;
  const Lt = 0.2;
  const Lr = 0.3;
  const widget = register(canvas, draw);
  const mode = setPicker('#irs-lens-mode', [['mirror', 'mirror', MIRROR_SVG], ['lens', 'lens', LENS_SVG]]);
  mode.addEventListener('change', () => { widget.dirty = true; });
  const sideIn = slider('irs-lens-side', (v) => `${v} cm`, () => { widget.dirty = true; });
  const lab = labels(canvas, { d1: [tex`\(D_1\)`], d2: [tex`\(D_2\)`] });

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const Li = sideIn() / 100;
    const lens = mode.value === 'lens';

    // Ray diagram on one axis: transmitter, surface, receiver.
    const R = g.narrow ? { x0: 40, x1: 420, yc: 150 } : { x0: 40, x1: 380, yc: 150 };
    const k = 290; // pixels per meter, across the link
    const xs = R.x0 + ((R.x1 - R.x0) * D1) / (D1 + D2);
    const tip = [R.x0, R.yc - (k * Lt) / 2];
    const hs = (k * Li) / 2;
    const yb = g.narrow ? 262 : 268;
    line(g, [R.x0 - 14, R.yc], [R.x1 + 14, R.yc], C.line, 1);
    g.save();
    g.beginPath();
    g.rect(R.x0 - 14, 8, R.x1 - R.x0 + 28, yb - 24);
    g.clip();
    for (const f of [-0.75, 0, 0.75]) {
      const p = [xs, R.yc + f * hs];
      const end = lens ? [R.x1, R.yc + (k * Lr) / 2] : [R.x1, tip[1] + ((p[1] - tip[1]) * (R.x1 - R.x0)) / (xs - R.x0)];
      line(g, tip, p, 'rgba(0, 95, 89, 0.55)', 1.3);
      line(g, p, end, 'rgba(0, 95, 89, 0.55)', 1.3);
    }
    g.restore();
    if (lens) {
      g.beginPath();
      g.ellipse(xs, R.yc, 8, hs, 0, 0, TAU);
      g.fillStyle = 'rgba(0, 95, 89, 0.18)';
      g.fill();
      g.strokeStyle = C.acc;
      g.lineWidth = 1.6;
      g.stroke();
    } else line(g, [xs, R.yc - hs], [xs, R.yc + hs], C.acc, 3);
    // Transmit aperture as an upright arrow; with the lens, its image on the receive aperture.
    line(g, [R.x0, R.yc + (k * Lt) / 2], tip, C.fg, 2.6);
    arrowHead(g, tip, [R.x0, R.yc], C.fg, 10);
    line(g, [R.x1, R.yc - (k * Lr) / 2], [R.x1, R.yc + (k * Lr) / 2], lens ? C.line : C.mut, 6);
    if (lens) {
      const im = [R.x1, R.yc + (k * Lr) / 2];
      line(g, [R.x1, R.yc - (k * Lr) / 2], im, C.fg, 2.6);
      arrowHead(g, im, [R.x1, R.yc], C.fg, 10);
    }
    text(g, 'transmitter', R.x0, R.yc + (k * Lr) / 2 + 30, { size: 13, col: C.mut });
    text(g, 'surface', xs, R.yc + hs + 18, { size: 13, col: C.mut });
    text(g, 'receiver', R.x1, R.yc + (k * Lr) / 2 + 30, { size: 13, col: C.mut });
    if (!g.narrow) {
      text(g, lens ? 'inverted' : 'no', R.x1 + 12, R.yc - 9, { size: 13, al: 'left', col: lens ? C.fg : C.mut });
      text(g, 'image', R.x1 + 12, R.yc + 9, { size: 13, al: 'left', col: lens ? C.fg : C.mut });
    } else if (lens) text(g, 'inverted image', R.x1, R.yc - (k * Lr) / 2 - 16, { size: 13, al: 'right' });
    else text(g, 'no image', R.x1, R.yc + (k * Lr) / 2 + 48, { size: 13, al: 'right', col: C.mut });
    line(g, [R.x0, yb], [R.x1, yb], C.mut, 1);
    for (const x of [R.x0, xs, R.x1]) line(g, [x, yb - 5], [x, yb + 5], C.mut, 1);
    lab.d1.at(g, (R.x0 + xs) / 2, yb + 16);
    lab.d2.at(g, (xs + R.x1) / 2, yb + 16);

    // The two antennas of the first figure, as the receiver sees them.
    const O = g.narrow ? { x: 100, y: 330, S: 260 } : { x: 470, y: 46, S: 220 };
    const del = lens ? (LAM * D1) / Li : (LAM * (D1 + D2)) / Lr;
    aperture(g, O.x, O.y, O.S, Lt, del);
    text(g, count((Lt / del) ** 2), O.x + O.S / 2, O.y - 20, { size: 15, col: C.acc, w: 650 });
    text(g, 'transmit aperture, as the receiver sees it', O.x + O.S / 2, O.y + O.S + 22, { size: 14 });
  }
}

/* ---------- 5. the lens phases against the upper bound ---------- */

// The transmitter's angle, 15 to 90 degrees in the steps of the data, set by turning the
// transmitter where a figure draws it. The canvas is the slider: arrow keys, Home, and End work as
// on a range input. draw() calls place() with the transmitter's center and grab radius.
function turner(canvas, g, widget, start) {
  const t = { deg: start, drag: null, pivot: null, reach: 0 };
  t.place = (pivot, reach) => { t.pivot = pivot; t.reach = reach; };
  t.active = () => Boolean(t.drag) || document.activeElement === canvas;
  const setDeg = (v) => {
    const next = Math.min(90, Math.max(15, Math.round(v / 5) * 5));
    if (next === t.deg) return;
    t.deg = next;
    canvas.setAttribute('aria-valuenow', String(next));
    canvas.setAttribute('aria-valuetext', `${next}°`);
    widget.dirty = true;
  };
  const logical = (e) => {
    const box = canvas.getBoundingClientRect();
    return [((e.clientX - box.left) * g.W) / box.width, ((e.clientY - box.top) * g.H) / box.height];
  };
  const near = (p) => Boolean(t.pivot) && Math.hypot(p[0] - t.pivot[0], p[1] - t.pivot[1]) < t.reach;
  // The array is a line through its center, so its angle counts modulo 180 degrees; past the
  // range, it stops at the nearer end.
  const aim = (p) => {
    const dx = p[0] - t.pivot[0];
    const dy = t.pivot[1] - p[1];
    if (Math.hypot(dx, dy) < 4) return;
    let a = ((Math.atan2(dy, dx) / DEG) % 180 + 180) % 180;
    if (a > 90) a = a < 142.5 ? 90 : 15;
    setDeg(a);
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = logical(e);
    if (!near(p)) return;
    t.drag = { id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
    aim(p);
    widget.dirty = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (t.drag && e.pointerId === t.drag.id) aim(logical(e));
    else if (e.pointerType === 'mouse') canvas.style.cursor = near(logical(e)) ? 'grab' : '';
  });
  const release = (e) => {
    if (!t.drag || e.pointerId !== t.drag.id) return;
    t.drag = null;
    canvas.style.cursor = '';
    widget.dirty = true;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('touchstart', (e) => { if (near(logical(e.touches[0]))) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    const to = { ArrowRight: t.deg + 5, ArrowUp: t.deg + 5, ArrowLeft: t.deg - 5, ArrowDown: t.deg - 5, Home: 15, End: 90 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setDeg(to);
  });
  canvas.addEventListener('focus', () => { widget.dirty = true; });
  canvas.addEventListener('blur', () => { widget.dirty = true; });
  return t;
}
// The transmitter on its dial, seen from above: a ring through its ends, dark while held or
// focused, the line toward the surface, and the angle theta between them.
function dial(g, A, ha, th, active, toward) {
  g.save();
  g.strokeStyle = active ? C.acc : '#aab3ae';
  g.lineWidth = active ? 1.6 : 1.1;
  g.setLineDash([3, 3]);
  g.beginPath();
  g.arc(A[0], A[1], ha, 0, TAU);
  g.stroke();
  g.restore();
  if (toward) stroke(g, [A, [A[0] + toward, A[1]]], C.mut, 1.1, [4, 3]);
  const da = [Math.cos(th), -Math.sin(th)];
  const ta = [A[0] - ha * da[0], A[1] - ha * da[1]];
  const tb = [A[0] + ha * da[0], A[1] + ha * da[1]];
  stroke(g, [ta, tb], C.fg, 4);
  dot(g, ta, 3.6, '#fff', active ? C.acc : C.fg, 1.6);
  dot(g, tb, 3.6, '#fff', active ? C.acc : C.fg, 1.6);
  const arcR = ha + 10;
  line(g, tb, [A[0] + (arcR + 6) * da[0], A[1] + (arcR + 6) * da[1]], C.mut, 1, [2, 2]);
  g.save();
  g.strokeStyle = C.mut;
  g.lineWidth = 1.1;
  g.beginPath();
  g.arc(A[0], A[1], arcR, -th, 0);
  g.stroke();
  g.restore();
  return arcR;
}

function rateWidget() {
  const canvas = $('#irs-rate');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const lab = labels(canvas, { th: [tex`\(\theta={}\)<span class="irs-num"></span>`, 'irs-left'] });
  const turn = turner(canvas, g, widget, 45);

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const deg = turn.deg;
    const th = deg * DEG;
    const psi = PSI * DEG;
    const L = g.narrow
      ? { F: { x0: 70, x1: 340, y0: 452, y1: 210 }, geo: { xs: 205, yc: 102, hop: 140, hs: 40, ha: 18, hr: 18, title: 160 }, ap: { x: 342, y: 76, k: 8, title: 160 } }
      : { F: { x0: 84, x1: 440, y0: 270, y1: 24 }, geo: { xs: 698, yc: 98, hop: 114, hs: 36, ha: 17, hr: 17, title: 150 }, ap: { x: 634, y: 232, k: 8, title: 308 } };

    // Spectral efficiency at this angle.
    const d = RISRATE[String(deg)];
    const P = RISRATE.Pt;
    const F = L.F;
    const ax = axes(g, { ...F, xr: [-10, 10], yr: [0, 20], xt: [-10, -5, 0, 5, 10], yt: [0, 5, 10, 15, 20], yl: 'spectral efficiency [bit/s/Hz]' });
    text(g, 'transmit power [dBm]', (F.x0 + F.x1) / 2, F.y0 + 42, { size: 14 });
    path(g, [...P.map((x, i) => [ax.X(x), ax.Y(d.upper[i])]), ...P.map((x, i) => [ax.X(x), ax.Y(d.proposed[i])]).reverse()], true);
    g.fillStyle = 'rgba(0, 95, 89, 0.1)';
    g.fill();
    const curve = (key) => P.map((x, i) => [ax.X(x), ax.Y(d[key][i])]);
    stroke(g, curve('mirror'), C.mut, 2.2);
    stroke(g, curve('upper'), C.fg, 2.4);
    stroke(g, curve('optimized'), C.fg, 1.6, [1.5, 4]);
    stroke(g, curve('proposed'), C.acc, 2.6, [9, 6]);
    // Labels at the right ends, pushed apart where the curves crowd.
    const n = P.length - 1;
    const ends = [
      { key: 'upper', t: 'upper bound', o: { col: C.fg } },
      { key: 'optimized', t: 'optimized phases', o: { col: C.fg } },
      { key: 'proposed', t: 'lens phases', o: { col: C.acc, w: 600 } },
    ].map((e) => ({ ...e, y: ax.Y(d[e.key][n]) })).sort((p, q) => p.y - q.y);
    for (let i = 1; i < ends.length; i += 1) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 16);
    const drop = Math.max(0, ends[ends.length - 1].y - ax.Y(d.proposed[n]) - 8);
    for (const e of ends) text(g, e.t, F.x1 + 8, e.y - drop / 2, { size: 13, al: 'left', ...e.o });
    const ym = ax.Y(d.mirror[n]);
    text(g, 'mirror', F.x1 + 8, ym - 8, { size: 13, al: 'left', col: C.mut });
    text(g, 'far-field optimal', F.x1 + 8, ym + 7, { size: 12, al: 'left', col: C.mut });

    // The geometry from above: the transmitter on the normal at angle theta, the receiver
    // 30 degrees off the normal, facing the surface. Both are 8 cm wide.
    const G = L.geo;
    const A = [G.xs - G.hop, G.yc];
    turn.place(A, G.ha + (g.narrow ? 24 : 16));
    const R = [G.xs - G.hop * Math.cos(psi), G.yc - G.hop * Math.sin(psi)];
    stroke(g, [A, [G.xs, G.yc], R], C.mut, 1.1, [4, 3]);
    band(g, G.xs, G.yc - G.hs, G.yc + G.hs);
    const dr = [-Math.sin(psi), Math.cos(psi)];
    const active = turn.active();
    const arcR = dial(g, A, G.ha, th, active);
    stroke(g, [[R[0] - G.hr * dr[0], R[1] - G.hr * dr[1]], [R[0] + G.hr * dr[0], R[1] + G.hr * dr[1]]], C.fg, 4);
    // The value starts just outside the arc, on its bisector, and reads away from the array.
    const la = Math.max(th / 2, 20 * DEG);
    lab.th.num.textContent = `${deg}°`;
    lab.th.at(g, A[0] + (arcR + 5) * Math.cos(la), A[1] - (arcR + 5) * Math.sin(la));
    text(g, 'Tx', A[0], G.yc + G.ha + 15, { size: 13 });
    text(g, 'Rx', R[0] - 20 * Math.cos(psi), R[1] - 20 * Math.sin(psi), { size: 13 });
    text(g, 'top view', (A[0] + G.xs) / 2, G.title, { size: 12, col: C.mut });
    text(g, 'drag Tx to turn it', (A[0] + G.xs) / 2, G.title + 15, { size: 12, col: active ? C.acc : C.mut });

    // The effective apertures on the common axis, face on: the transmitter 8 cm square, the
    // receiver 8 cm wide and 2 cm tall [cm, times k].
    const Q = L.ap;
    const k = Q.k;
    const tw = 4 * k * Math.sin(th);
    const rw = 4 * k * Math.cos(psi);
    g.fillStyle = TX_FILL;
    g.fillRect(Q.x - tw, Q.y - 4 * k, 2 * tw, 8 * k);
    g.strokeStyle = TX_EDGE;
    g.lineWidth = 1.5;
    g.strokeRect(Q.x - tw, Q.y - 4 * k, 2 * tw, 8 * k);
    g.fillStyle = RX_FILL;
    g.fillRect(Q.x - rw, Q.y - k, 2 * rw, 2 * k);
    g.strokeStyle = C.acc;
    g.strokeRect(Q.x - rw, Q.y - k, 2 * rw, 2 * k);
    text(g, 'Tx', Q.x, Q.y - 4 * k - 10, { size: 12, col: TX_EDGE });
    text(g, 'Rx', Q.x, Q.y, { size: 11, col: C.acc });
    const covers = Math.sin(th) >= Math.cos(psi) - 1e-9;
    text(g, covers ? 'Tx covers Rx' : 'neither covers the other', Q.x, Q.y + 4 * k + 18, { size: 13, col: covers ? C.fg : C.mut, w: covers ? 600 : '' });
    text(g, 'effective apertures', Q.x, Q.title, { size: 12, col: C.mut });
  }
}

/* ---------- 6. the side note: streams paired by strength ---------- */

// Data: power gains of the six strongest streams of each hop (squared singular values, each hop
// scaled to its strongest), and end to end, paired by strength as in the upper bound and with the
// lens phases (both scaled to the strongest paired stream), for transmitter angles of 15 to 90
// degrees; same setup as RISRATE. The second hop does not depend on the angle.
const RISMODES = {"h2":[1.0,0.955,0.64,0.166,0.138,0.132],"15":{"h1":[1.0,0.997,0.888,0.314,0.175,0.174],"up":[1.0,0.952,0.568,0.052,0.024,0.023],"lens":[0.912,0.138,0.1,0.015,0.003,0.0]},"20":{"h1":[1.0,0.997,0.888,0.314,0.3,0.299],"up":[1.0,0.953,0.568,0.052,0.042,0.039],"lens":[0.925,0.241,0.101,0.026,0.009,0.001]},"25":{"h1":[1.0,0.997,0.888,0.441,0.44,0.392],"up":[1.0,0.953,0.568,0.073,0.061,0.052],"lens":[0.937,0.364,0.103,0.04,0.024,0.003]},"30":{"h1":[1.0,0.997,0.888,0.583,0.581,0.517],"up":[1.0,0.953,0.568,0.097,0.08,0.068],"lens":[0.948,0.494,0.104,0.054,0.052,0.006]},"35":{"h1":[1.0,0.997,0.888,0.708,0.706,0.629],"up":[1.0,0.953,0.568,0.118,0.098,0.083],"lens":[0.956,0.616,0.105,0.094,0.067,0.01]},"40":{"h1":[1.0,0.997,0.888,0.809,0.806,0.718],"up":[1.0,0.953,0.568,0.134,0.112,0.095],"lens":[0.961,0.72,0.151,0.105,0.079,0.017]},"45":{"h1":[1.0,0.997,0.888,0.881,0.879,0.782],"up":[1.0,0.953,0.569,0.146,0.122,0.103],"lens":[0.964,0.798,0.218,0.106,0.087,0.024]},"50":{"h1":[1.0,0.997,0.929,0.926,0.888,0.825],"up":[1.0,0.953,0.595,0.154,0.123,0.109],"lens":[0.965,0.851,0.289,0.106,0.093,0.032]},"55":{"h1":[1.0,0.997,0.958,0.956,0.888,0.851],"up":[1.0,0.953,0.614,0.159,0.123,0.112],"lens":[0.965,0.883,0.357,0.106,0.097,0.039]},"60":{"h1":[1.0,0.997,0.976,0.973,0.888,0.866],"up":[1.0,0.953,0.625,0.161,0.123,0.114],"lens":[0.965,0.9,0.415,0.106,0.099,0.046]},"65":{"h1":[1.0,0.997,0.985,0.983,0.888,0.875],"up":[1.0,0.953,0.631,0.163,0.123,0.116],"lens":[0.965,0.907,0.462,0.106,0.099,0.051]},"70":{"h1":[1.0,0.997,0.991,0.988,0.888,0.88],"up":[1.0,0.953,0.634,0.164,0.123,0.116],"lens":[0.964,0.908,0.496,0.106,0.099,0.054]},"75":{"h1":[1.0,0.997,0.994,0.991,0.888,0.883],"up":[1.0,0.953,0.636,0.164,0.123,0.117],"lens":[0.964,0.907,0.52,0.106,0.099,0.057]},"80":{"h1":[1.0,0.997,0.996,0.993,0.888,0.884],"up":[1.0,0.953,0.637,0.165,0.123,0.117],"lens":[0.964,0.905,0.534,0.106,0.099,0.058]},"85":{"h1":[1.0,0.997,0.997,0.994,0.888,0.885],"up":[1.0,0.953,0.638,0.165,0.123,0.117],"lens":[0.964,0.904,0.542,0.106,0.099,0.059]},"90":{"h1":[1.0,0.997,0.997,0.995,0.888,0.888],"up":[1.0,0.953,0.638,0.165,0.123,0.117],"lens":[0.964,0.904,0.544,0.106,0.099,0.06]}};

function modesWidget() {
  const canvas = $('#irs-modes');
  const g = prep(canvas);
  const widget = register(canvas, draw);
  const lab = labels(canvas, { th: [tex`\(\theta={}\)<span class="irs-num"></span>`, 'irs-left'] });
  const turn = turner(canvas, g, widget, 15);

  function draw() {
    g.fit();
    g.clearRect(0, 0, g.W, g.H);
    const deg = turn.deg;
    const d = RISMODES[String(deg)];
    const L = g.narrow
      ? { x: [30, 128, 226], bw: 82, num: 12, title: 13, icon: 50, k: 3, key: [42, 58], keyText: 11, y0: 110, dy: 28, fs: 12, ha: 12, dx: 14, bx: 20, lx: 52, ly: 77 }
      : { x: [52, 214, 376], bw: 132, num: 22, title: 16, icon: 52, k: 4, key: [44, 62], keyText: 12.5, y0: 114, dy: 28, fs: 13, ha: 14, dx: 20, bx: 22, lx: 52, ly: 84 };
    const mid = (i) => L.x[i] + L.bw / 2;
    const bh = 14;

    text(g, 'first hop', mid(0), L.title, { size: L.fs + 0.5, w: 600 });
    text(g, 'second hop', mid(1), L.title, { size: L.fs + 0.5, w: 600 });
    text(g, 'end to end', mid(2), L.title, { size: L.fs + 0.5, w: 600 });

    // The effective aperture that limits each hop: the transmitter's narrows with the angle.
    const k = L.k;
    const tw = 8 * k * Math.sin(deg * DEG);
    const rw = 8 * k * Math.cos(PSI * DEG);
    const box = (cx, cy, w, h, fill, edge) => {
      g.fillStyle = fill;
      g.fillRect(cx - w / 2, cy - h / 2, w, h);
      g.strokeStyle = edge;
      g.lineWidth = 1.4;
      g.strokeRect(cx - w / 2, cy - h / 2, w, h);
    };
    // The transmitter, seen from above, turns on its dial; its effective aperture sits beside it.
    const A = [L.x[0] + L.dx, L.icon];
    turn.place(A, L.ha + (g.narrow ? 22 : 16));
    const active = turn.active();
    dial(g, A, L.ha, deg * DEG, active, L.ha + 14);
    text(g, 'Tx', A[0] - L.ha - 8, L.icon, { size: L.fs - 1, al: 'right' });
    box(mid(0) + L.bx, L.icon, tw, 8 * k, TX_FILL, TX_EDGE);
    lab.th.num.textContent = `${deg}°`;
    lab.th.at(g, L.lx, L.ly);
    if (!g.narrow) text(g, 'drag to turn', L.lx + 64, L.ly + 1, { size: 12, al: 'left', col: active ? C.acc : C.mut });
    box(mid(1), L.icon, rw, 2 * k, RX_FILL, C.acc);
    text(g, 'Rx', mid(1) - 4 * k - 14, L.icon, { size: L.fs - 1, col: C.acc, al: 'right' });

    // Key for the end-to-end column.
    g.strokeStyle = C.fg;
    g.lineWidth = 1.2;
    g.strokeRect(L.x[2] + 0.5, L.key[0] - 5, 16, 10);
    text(g, 'bound', L.x[2] + 22, L.key[0], { size: L.keyText, al: 'left' });
    g.fillStyle = C.acc;
    g.fillRect(L.x[2], L.key[1] - 3, 17, 6);
    text(g, 'lens phases', L.x[2] + 22, L.key[1], { size: L.keyText, al: 'left', col: C.acc, w: 600 });

    text(g, 'stream', L.num, L.y0 - 24, { size: L.fs - 1, col: C.mut, al: g.narrow ? 'left' : 'center' });
    for (let n = 0; n < 6; n += 1) {
      const y = L.y0 + n * L.dy;
      text(g, String(n + 1), L.num, y, { size: L.fs, col: C.mut, al: g.narrow ? 'left' : 'center' });
      for (let i = 0; i < 3; i += 1) {
        g.fillStyle = 'rgba(215, 220, 211, 0.55)';
        g.fillRect(L.x[i], y - bh / 2, L.bw, bh);
      }
      const bar = (i, v) => {
        g.fillStyle = '#b4bbbf';
        g.fillRect(L.x[i], y - bh / 2, L.bw * v, bh);
      };
      bar(0, d.h1[n]);
      bar(1, RISMODES.h2[n]);
      text(g, '×', (L.x[0] + L.bw + L.x[1]) / 2, y, { size: L.fs + 1, col: C.mut });
      text(g, '→', (L.x[1] + L.bw + L.x[2]) / 2, y, { size: L.fs + 1, col: C.mut });
      g.strokeStyle = C.fg;
      g.lineWidth = 1.2;
      g.strokeRect(L.x[2] + 0.5, y - bh / 2 + 0.5, Math.max(1, L.bw * d.up[n] - 1), bh - 1);
      g.fillStyle = C.acc;
      g.fillRect(L.x[2], y - 3, L.bw * d.lens[n], 6);
    }
  }
}

/* ---------- 7. side notes that slide in from the right ---------- */

function sideNote(section) {
  const track = $('.irs-track', section);
  const main = $('.irs-main', section);
  const lead = $('.irs-lead', section);
  const aside = $('.irs-aside', section);
  const body = $('.irs-aside-body', aside);
  const tab = $('.irs-aside-tab', aside);
  const title = $('h3', body);
  let open = false;

  function layout() {
    const vw = document.documentElement.clientWidth;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const box = section.getBoundingClientRect();
    const colRight = box.left + Math.min(45 * rem, box.width);
    const slim = vw < 700;
    const gap = slim ? rem : 3 * rem;
    const width = slim ? vw - 3.75 * rem : Math.min(36 * rem, vw - 6 * rem);
    const left = Math.min(colRight + gap, vw - 3.5 * rem); // keep a strip of the note in view
    const openLeft = slim ? 2.75 * rem : Math.min(left, vw - 3 * rem - width);
    // Where the note's strip overlaps the text column, the section's opening makes room for it,
    // and the closed note shows only beside it; elsewhere it can show more.
    const pad = Math.max(0, colRight + gap - left);
    lead.style.paddingRight = `${pad}px`;
    section.style.setProperty('--irs-aside-left', `${left - box.left}px`);
    section.style.setProperty('--irs-aside-width', `${width}px`);
    section.style.setProperty('--irs-shift', `${left - openLeft}px`);
    aside.classList.toggle('is-slim', vw - left < 9 * rem);
    const peek = pad > 0 ? lead.offsetHeight : Math.max(lead.offsetHeight, Math.min(aside.scrollHeight, 26 * rem));
    section.style.setProperty('--irs-peek-h', `${peek}px`);
    section.style.setProperty('--irs-open-h', `${aside.scrollHeight}px`);
    track.style.minHeight = open ? `${aside.scrollHeight}px` : '';
  }

  function toggle(show) {
    if (show === open) return;
    open = show;
    section.classList.toggle('is-open', open);
    tab.setAttribute('aria-expanded', String(open));
    body.inert = !open;
    track.style.minHeight = open ? `${aside.scrollHeight}px` : '';
    if (open) {
      const top = aside.getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top: top - 24, behavior: REDUCED ? 'auto' : 'smooth' });
      title.focus({ preventScroll: true });
    } else if (aside.contains(document.activeElement)) tab.focus({ preventScroll: true });
  }

  body.inert = true;
  section.classList.add('is-ready');
  layout();
  window.addEventListener('resize', layout);
  // The note's height changes once MathJax has typeset it and the fonts are in.
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(body);

  tab.addEventListener('click', (e) => { e.stopPropagation(); toggle(!open); });
  aside.addEventListener('click', () => { if (!open) toggle(true); });
  for (const link of section.querySelectorAll('.irs-note-link')) {
    link.addEventListener('click', (e) => { e.stopPropagation(); toggle(true); });
  }
  track.addEventListener('click', (e) => { if (open && !aside.contains(e.target)) toggle(false); });
  main.addEventListener('focusin', () => toggle(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      toggle(false);
      tab.focus({ preventScroll: true });
    }
  });
}

/* ---------- start ---------- */

dofWidget();
geoWidget();
phaseWidget();
lensWidget();
rateWidget();
modesWidget();
for (const section of document.querySelectorAll('.irs-has-aside')) sideNote(section);
requestAnimationFrame(frame);
