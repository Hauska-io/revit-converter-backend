import { File } from './file.domain';

export abstract class FileRepository {
  abstract createFile(
    originalName: string,
    extension: string,
    cid: string,
    projectId: string,
    rawResponse: string,
    ipfsRawResponse: string,
  ): Promise<File>;
  abstract getCidsByProjectId(
    projectId: string,
  ): Promise<{ cid: string; createdAt: string; originalName: string }[] | null>;
  abstract getFile(fileId: string): Promise<File | null>;
}
