import { ai, MODELS } from "./gemini";

export interface VectorDocument {
  id: string;
  vector: number[];
  metadata: any;
}

export class VectorStore {
  private documents: VectorDocument[] = [];

  async addDocument(id: string, text: string, metadata: any) {
    const response = await ai.models.embedContent({
      model: MODELS.EMBEDDING,
      contents: [{ parts: [{ text }] }],
    });
    
    const vector = response.embeddings[0].values;
    this.documents.push({ id, vector, metadata });
  }

  async search(query: string, limit: number = 5): Promise<any[]> {
    const response = await ai.models.embedContent({
      model: MODELS.EMBEDDING,
      contents: [{ parts: [{ text: query }] }],
    });
    
    const queryVector = response.embeddings[0].values;
    
    const results = this.documents.map(doc => ({
      ...doc,
      similarity: this.cosineSimilarity(queryVector, doc.vector)
    }));
    
    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
      .map(r => r.metadata);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

export const globalVectorStore = new VectorStore();
