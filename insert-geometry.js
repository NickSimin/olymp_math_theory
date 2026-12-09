// Usage: mutool run insert-geometry.js base.pdf chapter12a.pdf geometry-toc.pdf output.pdf
var book = new PDFDocument(scriptArgs[0]);
var chapter = new PDFDocument(scriptArgs[1]);
var overlay = new PDFDocument(scriptArgs[2]);
var root = book.getTrailer().get("Root");
var part2 = book.lookupDest(book.newString("part.2"));
var firstPart2 = book.findPageNumber(part2.get(0));
if (firstPart2 < 0 || !book.findPage(firstPart2).isIndirect())
    throw new Error("Cannot locate Part II");
if (book.countPages() !== 90 || firstPart2 !== 80)
    throw new Error("Expected the 90-page handbook-with-additions.pdf edition");
var savedLabel = firstPart2;
var map = book.newGraftMap();
for (var i = 0; i < chapter.countPages(); i++) {
    map.graftPage(firstPart2 + i, chapter, i);
    var sourceAnnots = chapter.findPage(i).get("Annots");
    if (!sourceAnnots) continue;
    var targetAnnots = book.newArray();
    sourceAnnots.resolve().forEach(function (annot) {
        if (annot.get("Subtype").asName() !== "Link") return;
        var action = annot.get("A");
        if (!action || action.get("S").asName() !== "URI") return;
        var copy = book.newDictionary();
        ["Type", "Subtype", "Rect", "Border", "A"].forEach(function (key) {
            var value = annot.get(key);
            if (value) copy.put(key, map.graftObject(value));
        });
        targetAnnots.push(book.addObject(copy));
    });
    book.findPage(firstPart2 + i).put("Annots", targetAnnots);
}
book.setPageLabels(firstPart2, "D", "79а.", 1);
book.setPageLabels(firstPart2 + chapter.countPages(), "D", "", savedLabel);
var destination = book.newArray();
destination.push(book.findPage(firstPart2));
destination.push(book.newName("Fit"));

var toc = book.findPage(2);
var overlayPage = overlay.findPage(0);
var formAttrs = book.newDictionary();
formAttrs.put("Type", book.newName("XObject"));
formAttrs.put("Subtype", book.newName("Form"));
formAttrs.put("BBox", book.graftObject(overlayPage.get("Parent", "MediaBox")));
formAttrs.put("Resources", book.graftObject(overlayPage.get("Resources")));
var form = book.addStream(overlayPage.get("Contents", 0).readStream(), formAttrs);
var resources = toc.get("Resources");
var xobjects = resources.get("XObject");
if (!xobjects || xobjects.isNull()) {
    xobjects = book.newDictionary();
    resources.put("XObject", xobjects);
}
xobjects.put("GeometryTOC", form);
var contents = toc.get("Contents");
var streams = book.newArray();
if (contents.resolve().isArray()) contents.resolve().forEach(function (item) { streams.push(item); });
else streams.push(contents);
streams.push(book.addStream("\nq /GeometryTOC Do Q\n", book.newDictionary()));
toc.put("Contents", streams);

var link = book.newDictionary();
link.put("Type", book.newName("Annot"));
link.put("Subtype", book.newName("Link"));
var rect = book.newArray();
[68, 51, 527, 67].forEach(function (value) { rect.push(value); });
link.put("Rect", rect);
var border = book.newArray();
[0, 0, 0].forEach(function (value) { border.push(value); });
link.put("Border", border);
link.put("Dest", destination);
toc.get("Annots").push(book.addObject(link));

var part1 = root.get("Outlines", "First", "Next");
if (part1.get("A", "D").asString() !== "part.1")
    throw new Error("Cannot locate Part I outline");
var last = part1.get("Last");
var item = book.newDictionary();
item.put("Title", book.newString("Комбинаторная геометрия"));
item.put("Dest", destination);
item.put("Prev", last);
item.put("Parent", part1);
var ref = book.addObject(item);
last.put("Next", ref);
part1.put("Last", ref);
var count = part1.get("Count").asNumber();
part1.put("Count", count + (count < 0 ? -1 : 1));

book.save(scriptArgs[3], "garbage,compress");
