// Small in-memory cart with a drawer. It is a demo store: checkout places no order.

export interface CartLine { id: string; name: string; shell: string; price: number; qty: number }

interface Options {
  onOpen: () => void;
  onClose: () => void;
  onCountChange: (count: number) => void;
  paintIcons: (root: ParentNode) => void;
}

const money = (n: number) => `$${n}`;

export function initCart(opts: Options) {
  const dialog = document.querySelector<HTMLDialogElement>("[data-cart]")!;
  const list = dialog.querySelector<HTMLElement>("[data-cart-items]")!;
  const empty = dialog.querySelector<HTMLElement>("[data-cart-empty]")!;
  const foot = dialog.querySelector<HTMLElement>("[data-cart-foot]")!;
  const total = dialog.querySelector<HTMLElement>("[data-cart-total]")!;
  const note = dialog.querySelector<HTMLElement>("[data-cart-note]")!;
  const lines: CartLine[] = [];

  function render() {
    list.innerHTML = lines.map((l) => `
      <li class="cart-item" data-id="${l.id}">
        <span class="egg egg--${l.shell}" aria-hidden="true"></span>
        <p>${l.name}<small>${l.shell === "brown" ? "Brown" : "White"} shells, ${money(l.price)} each</small></p>
        <div class="qty">
          <button type="button" data-dec aria-label="Remove one ${l.name.toLowerCase()} ${l.shell}"><span data-icon="minus"></span></button>
          <output aria-live="polite">${l.qty}</output>
          <button type="button" data-inc aria-label="Add one more ${l.name.toLowerCase()} ${l.shell}"><span data-icon="plus"></span></button>
        </div>
      </li>`).join("");
    opts.paintIcons(list);
    const count = lines.reduce((s, l) => s + l.qty, 0);
    empty.hidden = count > 0;
    foot.hidden = count === 0;
    total.textContent = money(lines.reduce((s, l) => s + l.qty * l.price, 0));
    opts.onCountChange(count);
  }

  list.addEventListener("click", (e) => {
    const btn = (e.target as Element).closest("button");
    const row = btn?.closest<HTMLElement>("[data-id]");
    if (!btn || !row) return;
    const i = lines.findIndex((l) => l.id === row.dataset.id);
    if (i < 0) return;
    if (btn.hasAttribute("data-inc")) lines[i].qty++;
    if (btn.hasAttribute("data-dec") && --lines[i].qty === 0) lines.splice(i, 1);
    note.textContent = "";
    render();
  });

  function open() {
    if (dialog.open) return;
    dialog.showModal();
    opts.onOpen();
  }
  function close() {
    if (!dialog.open) return;
    dialog.close();
  }
  dialog.addEventListener("close", () => opts.onClose());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  document.querySelectorAll("[data-cart-open]").forEach((b) => b.addEventListener("click", open));
  dialog.querySelectorAll("[data-cart-close]").forEach((b) => b.addEventListener("click", close));
  dialog.querySelector("[data-checkout]")!.addEventListener("click", () => {
    note.textContent = "This is a demo store, so no order was placed.";
  });

  render();

  return {
    add(item: Omit<CartLine, "qty">) {
      const found = lines.find((l) => l.id === item.id);
      if (found) found.qty++;
      else lines.push({ ...item, qty: 1 });
      note.textContent = "";
      render();
    },
  };
}
