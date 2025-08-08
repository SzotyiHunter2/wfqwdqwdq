
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function StreamOnePage() {
  return (
    <div className="container mx-auto px-4 py-24 sm:py-32">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl">
              <FileText className="h-8 w-8 text-primary" />
              Jogi Tájékoztató
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              A StreamOne oldalán megjelenő videók, képek, zenék és egyéb tartalmak nem a weboldal üzemeltetőjének tulajdonát képezik, és nem kerülnek tárolásra a szolgáltatás szerverein. Az elérhető tartalmak más weboldalakról származnak, ahová azokat harmadik felek töltötték fel.
            </p>
            <p>
              A StreamOne nem tölt fel tartalmat sem saját tárhelyre, sem más szolgáltatók rendszerébe. Az oldal célja, hogy az interneten már nyilvánosan hozzáférhető anyagokat egy egyszerűen használható felületen keresztül tegye elérhetővé. A megjelenített hivatkozások külső oldalakra mutatnak, azok működésére és tartalmára nincs ráhatásunk.
            </p>
            <p>
              A videók, képi elemek, hanganyagok és minden más médium eredeti forrása harmadik fél. Az ezekkel kapcsolatos minden jogi felelősség a tartalom feltöltőjét terheli. A StreamOne nem vállal felelősséget olyan fájlokért vagy anyagokért, amelyek nem a saját kezelésében vannak.
            </p>
            <p>
              Az oldalon említett márkanevek, logók, videók és más szellemi termékek az adott tulajdonosok jogait képezik. Amennyiben bármilyen jogi kérdés merül fel, kérjük, közvetlenül a tartalmat tároló vagy üzemeltető félhez forduljon.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
