import { describe, expect, it } from 'vitest';

import { decisionKind, parseDecisionDate, parseResults } from '@/lib/feeds/connectors/apd';

/**
 * A verbatim slice of what the authority's own search endpoint returned on
 * 2026-09-05, whitespace and all. Copied rather than paraphrased: the point of
 * these tests is to fail when their markup changes, and a tidied-up fixture
 * would quietly stop being representative.
 */
const FIXTURE = `<div id="search-result" aria-live="polite" aria-relevant="additions">            <div class="media">
        <div class="media-img mr-5 ">
                                        <img src="/bundles/x/img/icons/icon_type_document.svg" width="24" height="24" class="mx-auto my-0" alt="">
                        <div class="text">Document</div>
        </div>
        <div class="media-body" >
            <h3 class="media-title pr-sm-5 mr-sm-5 mt-3 mt-sm-0">
                <a href="/publications/decision-quant-au-fond-n0-223-2026.pdf">Décision quant au fond n° 223/2026 du 10 août 2026</a>
            </h3>
            <span class="media-date">2026</span>
            <div class="media-description pr-5">
                [version originale en néerlandais] La publication d&#039;une photo d&#039;un acte de naissance dans un article de journal en ligne
            </div>
            </div>
    </div>
    <hr>            <div class="media">
        <div class="media-body" >
            <h3 class="media-title pr-sm-5 mr-sm-5 mt-3 mt-sm-0">
                <a href="/publications/classement-sans-suite-n0-217-2026.pdf">Classement sans suite n° 217/2026 du 6 août 2026</a>
            </h3>
            <span class="media-date">2026</span>
            <div class="media-description pr-5">
                [version originale] Plainte pour absence de déréférencement par un moteur de recherche
            </div>
            </div>
    </div>`;

describe('APD result parsing', () => {
  it('extracts every publication in the fragment', () => {
    const results = parseResults(FIXTURE);
    expect(results).toHaveLength(2);
    expect(results[0]?.href).toBe('/publications/decision-quant-au-fond-n0-223-2026.pdf');
    expect(results[0]?.title).toBe('Décision quant au fond n° 223/2026 du 10 août 2026');
    expect(results[1]?.href).toBe('/publications/classement-sans-suite-n0-217-2026.pdf');
  });

  it('decodes entities and trims the description', () => {
    const [first] = parseResults(FIXTURE);
    expect(first?.description).toBe(
      "[version originale en néerlandais] La publication d'une photo d'un acte de naissance dans un article de journal en ligne",
    );
  });

  it('returns nothing rather than throwing on markup it does not recognise', () => {
    // The connector turns an empty parse into a visible zero in the ingestion
    // log; throwing here would take the whole run down for one source.
    expect(parseResults('<div class="media"><p>redesigned</p></div>')).toEqual([]);
    expect(parseResults('')).toEqual([]);
  });
});

describe('APD date parsing', () => {
  it('reads the full date out of the title', () => {
    // `media-date` carries the year alone, so the title is the only source of
    // a real date — without this every decision would sort to 1 January.
    expect(parseDecisionDate('Décision quant au fond n° 223/2026 du 10 août 2026')).toEqual(
      new Date(Date.UTC(2026, 7, 10)),
    );
    expect(parseDecisionDate('Classement sans suite n° 217/2026 du 6 août 2026')).toEqual(
      new Date(Date.UTC(2026, 7, 6)),
    );
  });

  it('handles every month name the authority uses', () => {
    const months = [
      ['janvier', 0],
      ['février', 1],
      ['mars', 2],
      ['avril', 3],
      ['mai', 4],
      ['juin', 5],
      ['juillet', 6],
      ['août', 7],
      ['septembre', 8],
      ['octobre', 9],
      ['novembre', 10],
      ['décembre', 11],
    ] as const;

    for (const [name, index] of months) {
      expect(parseDecisionDate(`Décision n° 1/2026 du 15 ${name} 2026`), name).toEqual(
        new Date(Date.UTC(2026, index, 15)),
      );
    }
  });

  it('returns null when the title carries no date', () => {
    expect(parseDecisionDate('Rapport annuel 2025')).toBeNull();
    expect(parseDecisionDate('Décision du machin 2026')).toBeNull();
  });
});

describe('APD act kinds', () => {
  it('separates the specific forms from the generic one', () => {
    // "Décision de transaction" also starts with "décision"; collapsing it into
    // DECISION would hide the settlements.
    expect(decisionKind('Décision quant au fond n° 223/2026 du 10 août 2026')).toBe('SUBSTANCE');
    expect(decisionKind('Décision de transaction n° 163/2026 du 16 juillet 2026')).toBe(
      'SETTLEMENT',
    );
    expect(decisionKind('Décision n° 12/2026 du 1 mars 2026')).toBe('DECISION');
  });

  it('recognises dismissals, warnings and court judgements', () => {
    expect(decisionKind('Classement sans suite n° 217/2026 du 6 août 2026')).toBe('DISMISSED');
    expect(decisionKind('Avertissement n° 177/2026 du 23 juillet 2026')).toBe('WARNING');
    expect(decisionKind('Arrêt de la Cour des marchés du 4 juin 2026')).toBe('COURT_JUDGEMENT');
  });

  it('falls back to OTHER instead of guessing', () => {
    expect(decisionKind('Rapport annuel 2025')).toBe('OTHER');
  });
});
