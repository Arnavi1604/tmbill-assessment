"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errorHandler = (err, req, res, next) => {
    console.error('Unhandled Error:', err);
    if (err.code && err.code.startsWith('P20')) {
        res.status(400).json({
            status: 'error',
            message: 'Database operation failed',
            details: err.meta?.message || err.message,
        });
        return;
    }
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    res.status(status).json({
        status: 'error',
        message,
        ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    });
};
exports.errorHandler = errorHandler;
