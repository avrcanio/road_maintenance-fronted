import { useState, useCallback } from 'react';
import { CustomerReviewResponse, CustomerReviewActionRequest } from '../types/api';
import { customerReviewApi, ApiError } from '../services/customerReviewApi';

/**
 * Custom hook for customer review operations
 */
export function useCustomerReview() {
  const [reviewData, setReviewData] = useState<CustomerReviewResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  /**
   * Fetch review data by JTI token
   */
  const fetchReview = useCallback(async (jtiToken: string) => {
    if (!jtiToken.trim()) {
      setError('JTI token je obavezan');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await customerReviewApi.getReviewByToken(jtiToken);
      setReviewData(data);
    } catch (err) {
      const errorMessage = customerReviewApi.getErrorMessage(err);
      setError(errorMessage);
      setReviewData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Submit review action
   */
  const submitAction = useCallback(async (
    jtiToken: string,
    actionData: CustomerReviewActionRequest
  ): Promise<boolean> => {
    if (!reviewData) {
      setError('Nema podataka za pregled');
      return false;
    }

    setSubmitting(true);
    setError(null);

    try {
      await customerReviewApi.submitReviewAction(jtiToken, actionData);
      
      // Refresh data after successful submission
      await fetchReview(jtiToken);
      
      return true;
    } catch (err) {
      const errorMessage = customerReviewApi.getErrorMessage(err);
      setError(errorMessage);
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [reviewData, fetchReview]);

  /**
   * Clear current state
   */
  const clearState = useCallback(() => {
    setReviewData(null);
    setError(null);
    setLoading(false);
    setSubmitting(false);
  }, []);

  /**
   * Validate action requirements
   */
  const validateAction = useCallback((
    action: CustomerReviewActionRequest['action'],
    comment?: string
  ): string | null => {
    if (!reviewData) {
      return 'Nema podataka za pregled';
    }

    if (!reviewData.allowed_actions.includes(action)) {
      return 'Ova akcija nije dozvoljena';
    }

    if (action === 'change_requested' && 
        reviewData.requires.comment_if_change_requested && 
        !comment?.trim()) {
      return 'Komentar je obavezan kada tražite izmjene';
    }

    return null;
  }, [reviewData]);

  return {
    // State
    reviewData,
    loading,
    error,
    submitting,
    
    // Actions
    fetchReview,
    submitAction,
    clearState,
    validateAction,
    
    // Helpers
    isValidToken: customerReviewApi.validateJtiToken,
  };
}