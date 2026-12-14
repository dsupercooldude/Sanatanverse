export interface CanonicalDivisionNode {
  id: string;
  number: string;
  name: string;
  sanskritName: string;
  subDivisionsLabel: string;
  subDivisionCount: number;
  estimatedVerses: number;
  keyTheme: string;
  featuredCitation?: string;
  externalEditionLabel: string;
  externalEditionUrl: string;
}

export interface CanonicalCollectionCatalog {
  collectionId: string;
  scriptureId: string;
  title: string;
  sanskritTitle: string;
  branch:
    | 'Veda'
    | 'Brahmana'
    | 'Upanishad'
    | 'Smriti'
    | 'Vedanga'
    | 'Darshana'
    | 'Itihasa'
    | 'Purana'
    | 'Agama'
    | 'Stotra';
  criticalEdition: string;
  externalArchiveLabel: string;
  externalArchiveUrl: string;
  totalCanonicalVerses: number;
  summary: string;
  divisions: CanonicalDivisionNode[];
}
