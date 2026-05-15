/// <reference types="jest" />
import { jest } from '@jest/globals';
import request from 'supertest';

import { createApp } from '../app';
import { searchRepos } from '../services/github';
import type { SearchResponse } from '../types';

jest.mock('../services/github', () => ({
  searchRepos: jest.fn(),
  clearCache: jest.fn(),
}));

const mockSearch = jest.mocked(searchRepos);

const mockResponse: SearchResponse = {
  repos: [
    {
      id: 1,
      name: 'react',
      fullName: 'facebook/react',
      url: 'https://github.com/facebook/react',
      description: 'UI library',
      owner: 'facebook',
      avatarUrl: 'https://example.com/a.png',
      language: 'JavaScript',
      topics: [],
      stars: 220000,
      forks: 45000,
      openIssues: 800,
      updatedAt: new Date().toISOString(),
      createdAt: '2013-05-24T00:00:00Z',
      score: 87,
      scoreBreakdown: { starsComponent: 50, forksComponent: 25, recencyComponent: 12 },
    },
  ],
  totalCount: 1,
  query: { language: 'javascript', createdAfter: '2020-01-01' },
  fetchedAt: new Date().toISOString(),
};

const app = createApp();

describe('GET /api/repos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearch.mockResolvedValue(mockResponse);
  });

  it('200 with valid params', async () => {
    const res = await request(app)
      .get('/api/repos')
      .query({ language: 'javascript', createdAfter: '2020-01-01' });

    expect(res.status).toBe(200);
    expect(res.body.repos).toHaveLength(1);
  });

  it('400 when language is missing', async () => {
    const res = await request(app)
      .get('/api/repos')
      .query({ createdAfter: '2020-01-01' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('400 when createdAfter format is wrong', async () => {
    const res = await request(app)
      .get('/api/repos')
      .query({ language: 'typescript', createdAfter: '01-01-2020' });

    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('createdAfter');
  });

  it('400 when perPage exceeds 100', async () => {
    const res = await request(app)
      .get('/api/repos')
      .query({ language: 'typescript', createdAfter: '2020-01-01', perPage: '999' });

    expect(res.status).toBe(400);
  });

  it('502 when GitHub service throws', async () => {
    const { AxiosError } = await import('axios');
    mockSearch.mockRejectedValueOnce(new AxiosError('Network error'));

    const res = await request(app)
      .get('/api/repos')
      .query({ language: 'typescript', createdAfter: '2020-01-01' });

    expect(res.status).toBe(502);
  });

  it('200 from /health', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});