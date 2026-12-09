// Usage: mutool run append-counting.js base.pdf counting-part.pdf counting-toc.pdf output.pdf
var book = new PDFDocument(scriptArgs[0]);
var part = new PDFDocument(scriptArgs[1]);
var overlay = new PDFDocument(scriptArgs[2]);
var first = book.countPages();
if (first !== 94 || part.countPages() < 3)
    throw new Error("Expected the geometry edition and a two-chapter supplement");

var map = book.newGraftMap();
for (var i = 0; i < part.countPages(); i++) {
    map.graftPage(first + i, part, i);
    var annots = part.findPage(i).get("Annots");
    if (!annots) continue;
    var target = book.newArray();
    annots.resolve().forEach(function (annot) {
        var action = annot.get("A");
        if (annot.get("Subtype").asName() !== "Link" ||
            !action || action.get("S").asName() !== "URI") return;
        var copy = book.newDictionary();
        ["Type", "Subtype", "Rect", "Border", "A"].forEach(function (key) {
            var value = annot.get(key);
            if (value) copy.put(key, map.graftObject(value));
        });
        target.push(book.addObject(copy));
    });
    if (target.length) book.findPage(first + i).put("Annots", target);
}
book.setPageLabels(first, "D", "", 90);

function destination(name) {
    var from = part.lookupDest(name);
    if (!from) throw new Error("Missing destination: " + name.asString());
    var page = part.findPageNumber(from.get(0));
    if (page < 0) throw new Error("Missing page for destination");
    var to = book.newArray();
    to.push(book.findPage(first + page));
    for (var j = 1; j < from.length; j++)
        to.push(from.get(j) ? book.graftObject(from.get(j)) : book.newNull());
    return to;
}

var toc = book.findPage(3);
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
xobjects.put("CountingTOC", form);
var contents = toc.get("Contents");
var streams = book.newArray();
if (contents.resolve().isArray()) contents.resolve().forEach(function (item) { streams.push(item); });
else streams.push(contents);
streams.push(book.addStream("\nq /CountingTOC Do Q\n", book.newDictionary()));
toc.put("Contents", streams);

[["part.3", 566], ["chapter.21", 590], ["chapter.22", 610]].forEach(function (entry) {
    var link = book.newDictionary();
    link.put("Type", book.newName("Annot"));
    link.put("Subtype", book.newName("Link"));
    var rect = book.newArray();
    [68, 839 - entry[1], 527, 854 - entry[1]].forEach(function (value) { rect.push(value); });
    link.put("Rect", rect);
    var border = book.newArray();
    [0, 0, 0].forEach(function (value) { border.push(value); });
    link.put("Border", border);
    link.put("Dest", destination(part.newString(entry[0])));
    toc.get("Annots").push(book.addObject(link));
});

var outlines = book.getTrailer().get("Root", "Outlines");
function appendOutline(parent, source) {
    var item = book.newDictionary();
    item.put("Title", book.newString(source.get("Title").asString()));
    item.put("Dest", destination(source.get("A", "D")));
    item.put("Parent", parent);
    var ref = book.addObject(item);
    var last = parent.get("Last");
    if (last) {
        last.put("Next", ref);
        item.put("Prev", last);
    } else {
        parent.put("First", ref);
    }
    parent.put("Last", ref);

    var total = 0;
    for (var child = source.get("First"); child; child = child.get("Next"))
        total += appendOutline(ref, child);
    if (total) item.put("Count", -total);
    return total + 1;
}
appendOutline(outlines, part.getTrailer().get("Root", "Outlines", "First"));
outlines.put("Count", outlines.get("Count").asNumber() + 1);
book.save(scriptArgs[3], "garbage,compress");
