import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import {
  BLOGPOSTS_DB_ADAPTER,
  BlogpostsDbAdapter,
  BlogpostsService,
} from './blogposts.service';

describe('BlogpostsService', () => {
  let service: BlogpostsService;
  const dbMock: BlogpostsDbAdapter = {
    getAll: vi.fn(),
    setPost: vi.fn(),
    removePost: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: BLOGPOSTS_DB_ADAPTER, useValue: dbMock }],
    });
    service = TestBed.inject(BlogpostsService);
  });

  it('findAll returns posts with Firebase keys attached', async () => {
    vi.mocked(dbMock.getAll).mockResolvedValue({
      first: { id: 1, heading: 'First Post!!!', summary: 'Summary 1', body: 'Body 1' },
      '2': { id: 2, heading: 'Second Post', body: 'Body 2' },
    });

    const posts = await service.findAll();

    expect(posts).toEqual([
      { key: '2', id: 2, heading: 'Second Post', body: 'Body 2' },
      { key: 'first', id: 1, heading: 'First Post!!!', summary: 'Summary 1', body: 'Body 1' },
    ]);
  });

  it('findAll returns empty array when database has no posts', async () => {
    vi.mocked(dbMock.getAll).mockResolvedValue(null);

    expect(await service.findAll()).toEqual([]);
  });

  it('find matches a post by internal id regardless of Firebase key', async () => {
    vi.mocked(dbMock.getAll).mockResolvedValue({
      first: { id: 1, heading: 'First Post!!!', summary: 'Summary 1', body: 'Body 1' },
    });

    expect(await service.find(1)).toEqual({
      key: 'first',
      id: 1,
      heading: 'First Post!!!',
      summary: 'Summary 1',
      body: 'Body 1',
    });
    expect(await service.find(999)).toBeUndefined();
  });

  it('save updates an existing post in place using its Firebase key', async () => {
    vi.mocked(dbMock.setPost).mockResolvedValue(undefined);

    await service.save({
      key: 'first',
      id: 1,
      heading: 'Updated First Post',
      summary: 'Updated summary',
      body: 'Updated body',
      timestamp: 123456,
    });

    expect(dbMock.setPost).toHaveBeenCalledWith('first', {
      id: 1,
      heading: 'Updated First Post',
      summary: 'Updated summary',
      body: 'Updated body',
      timestamp: 123456,
    });
  });

  it('save generates an id and omits undefined optional fields for new posts', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    vi.mocked(dbMock.setPost).mockResolvedValue(undefined);

    await service.save({
      heading: 'Brand New',
      body: 'Post body',
    });

    expect(dbMock.setPost).toHaveBeenCalledWith('1700000000000', {
      id: 1700000000000,
      heading: 'Brand New',
      summary: '',
      body: 'Post body',
    });
  });

  it('delete removes by Firebase key when present and falls back to id', async () => {
    vi.mocked(dbMock.removePost).mockResolvedValue(undefined);

    await service.delete({ key: 'first', id: 1, heading: 'First', body: 'Body' });
    expect(dbMock.removePost).toHaveBeenCalledWith('first');

    await service.delete({ id: 42, heading: 'Numeric', body: 'Body' });
    expect(dbMock.removePost).toHaveBeenCalledWith('42');
  });

  it('delete is a no-op when neither key nor id is present', async () => {
    await service.delete({ heading: 'Unsaved', body: 'Body' });
    expect(dbMock.removePost).not.toHaveBeenCalled();
  });
});
