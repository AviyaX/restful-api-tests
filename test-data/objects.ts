import type { ObjectPayload } from '../models/object.model';

/** Sample payload from the API docs. */
export const SAMPLE_LAPTOP: ObjectPayload = {
  name: 'Apple MacBook Pro 16',
  data: {
    year: 2019,
    price: 1849.99,
    'CPU model': 'Intel Core i9',
    'Hard disk size': '1 TB',
  },
};

/** Collection used by the authenticated CRUD suite. */
export const QA_COLLECTION = 'qa-automation';
