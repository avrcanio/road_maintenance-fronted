import { 
  CustomerReviewResponse, 
  CustomerReviewActionRequest
} from '../types/api';

// Custom error class
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * API Service for Customer Review functionality
 */
class CustomerReviewApiService {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl;
  }

  /**
   * Fetch customer review data by JTI token
   */
  async getReviewByToken(jtiToken: string): Promise<CustomerReviewResponse> {
    if (!jtiToken.trim()) {
      throw new ApiError('JTI token je obavezan', 400);
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/api/public/review/item/${jtiToken}/`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new ApiError(
          `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          errorText
        );
      }

      const data: CustomerReviewResponse = await response.json();
      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Network or parsing errors
      throw new ApiError(
        error instanceof Error ? error.message : 'Došlo je do neočekivane greške',
        0
      );
    }
  }

  /**
   * Submit customer review action (accept or request changes)
   */
  async submitReviewAction(
    jtiToken: string, 
    actionData: CustomerReviewActionRequest
  ): Promise<boolean> {
    if (!jtiToken.trim()) {
      throw new ApiError('JTI token je obavezan', 400);
    }

    if (!actionData.action) {
      throw new ApiError('Akcija je obavezna', 400);
    }

    // Validate comment requirement
    if (actionData.action === 'change_requested' && !actionData.comment?.trim()) {
      throw new ApiError('Komentar je obavezan kada tražite izmjene', 400);
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/api/public/review/item/${jtiToken}/`,
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(actionData),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new ApiError(
          `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          errorText
        );
      }

      return true;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Network or parsing errors
      throw new ApiError(
        error instanceof Error ? error.message : 'Došlo je do neočekivane greške pri slanju',
        0
      );
    }
  }

  /**
   * Validate JTI token format (basic validation)
   */
  validateJtiToken(token: string): boolean {
    // Basic validation - JTI tokens are typically base64url encoded
    if (!token || token.length < 10) {
      return false;
    }
    
    // Check for valid characters (alphanumeric, -, _)
    const validTokenRegex = /^[A-Za-z0-9\-_]+$/;
    return validTokenRegex.test(token);
  }

  /**
   * Get human-readable error message
   */
  getErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
      return error.message;
    }
    
    if (error instanceof Error) {
      return error.message;
    }
    
    return 'Došlo je do neočekivane greške';
  }
}

// Create and export singleton instance
export const customerReviewApi = new CustomerReviewApiService();

// Export class for custom instances
export { CustomerReviewApiService };