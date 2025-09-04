export interface paths {
  "/v1/payment-intents": {
    post: {
      requestBody: {
        content: {
          "application/json": {
            merchantId: string;
            orderId: string;
            amount: string;
            currency: "USDC" | "USDT";
            chain: "polygon";
            expiresAt?: string;
            metadata?: Record<string, unknown>;
          };
        };
      };
      responses: {
        201: {
          content: {
            "application/json": {
              id: string;
              address: string;
              amount: string;
              currency: "USDC" | "USDT";
              chain: "polygon";
              expiresAt: string;
              createdAt: string;
            };
          };
        };
        400: {
          content: {
            "application/json": {
              type?: string;
              title?: string;
              status?: number;
              detail?: string;
              instance?: string;
            };
          };
        };
      };
    };
  };
  "/v1/payment-intents/{id}": {
    get: {
      parameters: {
        path: {
          id: string;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": {
              id: string;
              address: string;
              amount: string;
              currency: "USDC" | "USDT";
              chain: "polygon";
              status: "pending" | "succeeded" | "settled" | "refunded";
              txHash?: string | null;
              settlementStatus: "none" | "pending_fiat" | "paid_out";
              confirmations: number;
              requiredConfirmations: number;
              expiresAt: string;
              createdAt: string;
            };
          };
        };
        404: {
          content: {
            "application/json": {
              type?: string;
              title?: string;
              status?: number;
              detail?: string;
              instance?: string;
            };
          };
        };
      };
    };
  };
  "/v1/refunds": {
    post: {
      requestBody: {
        content: {
          "application/json": {
            intentId: string;
            amount: string;
            currency: "USDC" | "USDT";
            reason?: string;
          };
        };
      };
      responses: {
        201: {
          content: {
            "application/json": {
              id: string;
              intentId: string;
              amount: string;
              currency: "USDC" | "USDT";
              status: "pending" | "processing" | "succeeded" | "failed";
              refundTxHash?: string | null;
              reason?: string | null;
              createdAt: string;
            };
          };
        };
      };
    };
  };
  "/health": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": {
              status: string;
              timestamp: string;
            };
          };
        };
      };
    };
  };
}