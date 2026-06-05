"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_json_1 = __importDefault(require("./swagger.json"));
const api_routes_1 = __importDefault(require("./routes/api.routes"));
const socket_service_1 = require("./sockets/socket.service");
const error_1 = require("./middleware/error");
const rate_limiter_1 = require("./middleware/rate-limiter");
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const PORT = process.env.PORT || 5000;
app.use((0, helmet_1.default)());
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
app.use((0, cors_1.default)({
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    credentials: true,
}));
app.use(express_1.default.json());
socket_service_1.socketService.init(server);
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_json_1.default));
app.use('/api', rate_limiter_1.apiLimiter, api_routes_1.default);
app.get('/', (req, res) => {
    res.json({
        status: 'success',
        message: 'OMS API is running',
        docs: `http://localhost:${PORT}/api-docs`
    });
});
app.use((req, res) => {
    res.status(404).json({
        status: 'fail',
        message: `Endpoint ${req.method} ${req.originalUrl} not found`,
    });
});
app.use(error_1.errorHandler);
server.listen(PORT, () => {
    console.log(`🚀 Server is listening on http://localhost:${PORT}`);
    console.log(`📖 API Docs available at http://localhost:${PORT}/api-docs`);
});
