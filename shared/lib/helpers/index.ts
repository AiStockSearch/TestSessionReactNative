// Публичный API helpers (FSD shared/lib)

export {
  formatDuration,
  formatTimestamp,
  formatSeverity,
  formatJson,
} from './format';

export {
  categorizeEvent,
  normalizeEvents,
  groupEventsByCategory,
  findPendingRequests,
  findOrphanResponses,
  findNextError,
  findNextFailedRequest,
  findNextPendingRequest,
  findNextErrorInFiltered,
  findNextFailedRequestInFiltered,
  findNextPendingRequestInFiltered,
  type FilteredEventItem,
} from './events';

export { calculateSeverity } from './severity';

export {
  extractEventSequence,
  calculateSimilarity,
  generateDiff,
  findSimilarSessions,
  type DiffItem,
  type SimilarSession,
} from './similarity';
