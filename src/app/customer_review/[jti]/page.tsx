'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from "next/image";
import MapComponent from '../../../components/MapComponent';
import { useCustomerReview } from '../../../hooks/useCustomerReview';
import { 
  ReviewStatusText, 
  ReviewStatusColors, 
  ActionLabels,
  CustomerReviewActionRequest 
} from '../../../types/api';
import { 
  formatDate, 
  getGeometryStats, 
  formatQuantity, 
  getTimeUntilDeadline,
  isDeadlinePassed 
} from '../../../utils/reviewUtils';

export default function CustomerReviewPage() {
  const params = useParams();
  const jtiToken = params.jti as string;
  
  const {
    reviewData,
    loading,
    error,
    submitting,
    fetchReview,
    submitAction,
    validateAction,
    isValidToken
  } = useCustomerReview();
  
  const [selectedAction, setSelectedAction] = useState<CustomerReviewActionRequest['action'] | ''>('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (jtiToken && isValidToken(jtiToken)) {
      fetchReview(jtiToken);
    }
  }, [jtiToken, fetchReview, isValidToken]);

  const handleSubmitReview = async () => {
    if (!reviewData || !selectedAction) return;

    // Validate action
    const validationError = validateAction(selectedAction, comment);
    if (validationError) {
      alert(validationError);
      return;
    }

    const actionData: CustomerReviewActionRequest = {
      action: selectedAction,
      ...(selectedAction === 'change_requested' && comment && { comment })
    };

    const success = await submitAction(jtiToken, actionData);
    
    if (success) {
      alert('Vaša odluka je uspješno zabilježena!');
      setSelectedAction('');
      setComment('');
    }
  };



  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Image
              className="dark:invert"
              src="/next.svg"
              alt="Logo"
              width={120}
              height={25}
              priority
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Pregled rada - Kupac
          </h1>
          <p className="text-gray-600">
            Molimo pregledajte izvršeni rad i potvrdite ili zatražite izmjene
          </p>
          {jtiToken && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                <span className="font-medium">JTI Token:</span> {jtiToken}
              </p>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Učitavam podatke...</p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <div className="text-red-400">⚠️</div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Greška</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Review Data Display */}
        {reviewData && (
          <div className="space-y-6">
            {/* Review Info */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Informacije o pregledu
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-500">Status:</span>
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ml-2 ${ReviewStatusColors[reviewData.review.status]}`}>
                    {ReviewStatusText[reviewData.review.status]}
                  </div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Verzija:</span>
                  <span className="ml-2 text-gray-900">{reviewData.review.version}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Rok:</span>
                  <span className={`ml-2 ${isDeadlinePassed(reviewData.review.deadline) ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                    {formatDate(reviewData.review.deadline)}
                  </span>
                  {!isDeadlinePassed(reviewData.review.deadline) && (
                    <span className="ml-2 text-xs text-blue-600">
                      ({getTimeUntilDeadline(reviewData.review.deadline)})
                    </span>
                  )}
                </div>
                <div className="md:col-span-2">
                  <span className="text-sm font-medium text-gray-500">Napomena:</span>
                  <p className="mt-1 text-gray-900">{reviewData.review.note_public}</p>
                </div>
              </div>
              {reviewData.ui.deadline_hint && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm text-blue-800">{reviewData.ui.deadline_hint}</p>
                </div>
              )}
            </div>

            {/* Work Item Info */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Stavka rada
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-500">ID:</span>
                  <span className="ml-2 text-gray-900">{reviewData.work_item.id}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Oznaka:</span>
                  <span className="ml-2 text-gray-900">{reviewData.work_item.label}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Količina:</span>
                  <span className="ml-2 text-gray-900">
                    {formatQuantity(reviewData.work_item.quantity, reviewData.work_item.unit)}
                  </span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Tip operacije:</span>
                  <span className="ml-2 text-gray-900">{reviewData.work_item.operation_type}</span>
                </div>
              </div>
            </div>

            {/* Geometry Info with Map */}
            {reviewData.geometry.route_line && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Geometrija
                </h2>
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-md p-4">
                    {(() => {
                      const stats = getGeometryStats(reviewData.geometry);
                      return (
                        <>
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            Tip: {stats.geometryType}
                          </p>
                          <p className="text-sm text-gray-600">
                            Koordinate: {stats.pointCount} točaka u {stats.coordinateRings} prstenu
                          </p>
                        </>
                      );
                    })()}
                  </div>
                  
                  {/* OpenLayers Map */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Karta lokacije</h3>
                    <MapComponent geometry={reviewData.geometry} />
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            {reviewData.allowed_actions.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Vaša odluka
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Odaberite akciju:
                    </label>
                    <select
                      value={selectedAction}
                      onChange={(e) => setSelectedAction(e.target.value as CustomerReviewActionRequest['action'] | '')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Odaberite --</option>
                      {reviewData.allowed_actions.map((action) => (
                        <option key={action} value={action}>
                          {ActionLabels[action]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedAction === 'change_requested' && reviewData.requires.comment_if_change_requested && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Komentar (obavezno):
                      </label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Opišite što treba promijeniti..."
                      />
                    </div>
                  )}

                  <button
                    onClick={handleSubmitReview}
                    disabled={
                      submitting || 
                      !selectedAction || 
                      (selectedAction === 'change_requested' && reviewData.requires.comment_if_change_requested && !comment.trim())
                    }
                    className="w-full px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {submitting ? 'Šalje se...' : 'Pošalji odluku'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* No Token State */}
        {!jtiToken && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Nedostaje JTI Token
            </h2>
            <p className="text-gray-600">
              Molimo pristupite putem ispravnog linka s JTI tokenom
            </p>
          </div>
        )}
      </div>
    </div>
  );
}