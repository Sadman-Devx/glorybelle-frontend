/* =============================================================================
   Built-in "Condizioni di vendita": a DRAFT based on what the site already
   promises and on the consumer rules of the Italian Codice del Consumo. The
   owner must have it checked before launch, and can replace it in the admin.
   Format: blank line = new paragraph, "## " = heading.
   ============================================================================= */
export const DEFAULT_TERMS = `## 1. Ambito di applicazione

Queste condizioni regolano la vendita online dei gioielli GLORYBELLE ai consumatori. I dati del venditore e i contatti sono indicati in questa pagina.

## 2. Prodotti e prezzi

Le caratteristiche di ogni gioiello sono descritte nella sua scheda. I prezzi sono espressi in euro. Il totale da pagare, con eventuali sconti e costi, è mostrato prima dell'invio dell'ordine.

## 3. Ordine e conclusione del contratto

Per ordinare scegli il prodotto, aggiungilo al carrello, inserisci i dati richiesti e premi il pulsante di pagamento. Prima di inviare l'ordine puoi controllare e correggere i dati. Dopo l'ordine ricevi un'email di conferma.

## 4. Pagamento

Il pagamento avviene online con carta, tramite il servizio Stripe. Non conserviamo i dati completi della carta.

## 5. Spedizione e consegna

La spedizione assicurata è gratuita in tutta Italia. Se non è indicato un termine diverso, consegniamo entro 30 giorni dalla conclusione del contratto. Il rischio di perdita o danneggiamento passa a te quando ricevi il pacco.

## 6. Diritto di recesso

Hai il diritto di recedere dal contratto, senza indicarne il motivo, entro 14 giorni dal giorno in cui ricevi i beni. Oltre a questo diritto, accettiamo il reso gratuito entro 30 giorni dalla consegna.

Puoi recedere online dalla pagina "Recedi dal contratto qui", collegata in fondo a ogni pagina del sito: ricevi subito per email la ricevuta con data e ora. Puoi anche inviarci una qualsiasi dichiarazione esplicita per email o per posta.

Dopo aver comunicato il recesso, restituisci i beni senza indebito ritardo e al più tardi entro 14 giorni. Rimborsiamo tutti i pagamenti ricevuti, comprese le spese di consegna standard, entro 14 giorni da quando veniamo informati del recesso, con lo stesso mezzo di pagamento. Possiamo trattenere il rimborso finché non riceviamo i beni o la prova che li hai spediti.

Rispondi solo della diminuzione di valore dovuta a un uso dei beni diverso da quello necessario per stabilirne natura, caratteristiche e funzionamento.

Il diritto di recesso non si applica ai beni confezionati su misura o chiaramente personalizzati, come i gioielli creati nel nostro Atelier.

## 7. Modulo di recesso tipo

Compila e restituisci questo testo solo se vuoi recedere senza usare la funzione online: "Con la presente notifico il recesso dal mio contratto di vendita dei seguenti beni: … Ordinati il … / ricevuti il … Nome del consumatore … Indirizzo del consumatore … Data … Firma (solo se il modulo è inviato su carta)."

## 8. Garanzia legale di conformità

I beni sono coperti dalla garanzia legale di conformità prevista dal Codice del Consumo, per i difetti che si manifestano entro due anni dalla consegna. In caso di difetto hai diritto, secondo le condizioni di legge, alla riparazione o sostituzione senza spese e, nei casi previsti, alla riduzione del prezzo o alla risoluzione del contratto.

## 9. Reclami e controversie

Per qualsiasi reclamo scrivici ai contatti indicati in questa pagina. Si applica la legge italiana, salve le tutele inderogabili del Paese di residenza del consumatore. Per le controversie è competente il giudice del luogo di residenza o domicilio del consumatore. Puoi anche rivolgerti a un organismo di risoluzione alternativa delle controversie.

## 10. Dati personali

Il trattamento dei dati è descritto nell'Informativa sulla privacy.`;

export interface TermsBlock {
  heading: boolean;
  text: string;
}

export function termsBlocks(body: string): TermsBlock[] {
  return body
    .replace(/\r\n/g, '\n')
    .replace(/^(## .*)$/gm, '\n$1\n')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part.startsWith('## ') ? { heading: true, text: part.slice(3) } : { heading: false, text: part },
    );
}
