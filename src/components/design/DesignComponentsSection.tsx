import { useState } from 'react';
import {
  Accordion,
  AppIcon,
  Button,
  Checkbox,
  ChevronLink,
  Chip,
  Dialog,
  GridBackdrop,
  Input,
  KbdHint,
  Logo,
  PriceTag,
  ProductColourScope,
  SearchPill,
  SectionHeader,
  Select,
  Sheet,
  Skeleton,
  SpotlightCard,
  StatusChip,
  Tabs,
  useToast,
} from '../primitives';

export function DesignComponentsSection() {
  const { toast } = useToast();
  const [chipFilter, setChipFilter] = useState<'all' | 'money' | 'play' | 'ai'>('all');
  const [tab, setTab] = useState('overlays');
  const [searchValue, setSearchValue] = useState('');
  const [checked, setChecked] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <section id="components" className="space-y-8">
      <SectionHeader
        eyebrow="04 · Components"
        leadClause="Every primitive."
        keyClause="Real interactive states."
        subtitle="Test buttons, chips, inputs, spotlight cards, app icons, tabs, accordions, dialogs, drawers, and toasts."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SpotlightCard padding="md" radius="lg" className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="type-label text-ink-2">Buttons & Links</p>
            <Logo height={20} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg">
              Primary large
            </Button>
            <Button variant="primary" size="md">
              Primary medium
            </Button>
            <Button variant="secondary" size="md">
              Secondary
            </Button>
            <Button variant="quiet" size="md">
              Quiet
            </Button>
            <Button variant="primary" size="md" loading>
              Saving
            </Button>
            <Button variant="secondary" size="md" disabled>
              Disabled
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-hairline">
            <ChevronLink to="/shop">Learn more</ChevronLink>
            <ProductColourScope product="runway">
              <ChevronLink to="/collections/money">Runway link</ChevronLink>
            </ProductColourScope>
            <ProductColourScope product="prompt-vault">
              <ChevronLink to="/collections/ai">Prompt Vault link</ChevronLink>
            </ProductColourScope>
            <PriceTag cents={1400} />
            <PriceTag cents={3900} pill />
          </div>
        </SpotlightCard>

        <SpotlightCard padding="md" radius="lg" className="space-y-5">
          <p className="type-label text-ink-2">Chips, Status, Keyboard & Icons</p>
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'money', 'play', 'ai'] as const).map((key) => (
              <Chip
                key={key}
                active={chipFilter === key}
                count={key === 'all' ? 12 : key === 'money' ? 6 : 3}
                onClick={() => setChipFilter(key)}
              >
                {key === 'all' ? 'All tools' : key.toUpperCase()}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusChip tone="new">New</StatusChip>
            <StatusChip tone="soon">Soon</StatusChip>
            <StatusChip tone="live">v1.4</StatusChip>
            <StatusChip tone="neutral">Offline</StatusChip>
            <KbdHint>⌘K</KbdHint>
            <KbdHint>/</KbdHint>
            <KbdHint>Esc</KbdHint>
          </div>
          <div className="flex items-end gap-4 pt-2 border-t border-hairline">
            <AppIcon slug="runway" size={32} />
            <AppIcon slug="prompt-vault" size={40} />
            <AppIcon slug="loot-odds" size={56} />
            <AppIcon slug="invoice-foundry" size={64} />
          </div>
        </SpotlightCard>

        <SpotlightCard padding="md" radius="lg" className="space-y-4">
          <p className="type-label text-ink-2">Form Controls</p>
          <SearchPill
            value={searchValue}
            onChange={setSearchValue}
            placeholder="Search tools, tags, or formats"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Receipt email"
              placeholder="you@domain.com"
              hint="Used only for your invoice."
            />
            <Select
              label="Collection"
              options={[
                { value: 'money', label: 'Money (6 tools)' },
                { value: 'play', label: 'Play (3 tools)' },
                { value: 'ai', label: 'AI (3 tools)' },
              ]}
            />
          </div>
          <Input
            label="Validation state"
            defaultValue="invalid-email"
            error="Enter a valid email address."
          />
          <Checkbox
            label="Send release notes when new tools ship"
            description="Low volume. Unsubscribe in one click."
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
        </SpotlightCard>

        <div className="relative rounded-[20px] bg-surface border border-hairline p-5 md:p-6 overflow-hidden space-y-5">
          <GridBackdrop fade="radial" />
          <div className="relative z-10 space-y-5">
            <p className="type-label text-ink-2">Overlays, Tabs & Accordion (on GridBackdrop)</p>
            <Tabs
              ariaLabel="Design preview tabs"
              activeId={tab}
              onChange={setTab}
              items={[
                {
                  id: 'overlays',
                  label: 'Overlays',
                  content: (
                    <div className="flex flex-wrap gap-3">
                      <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                        Open dialog
                      </Button>
                      <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                        Open sheet
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() =>
                          toast({
                            title: 'Added to bag.',
                            description: '1 licence. Yours for life.',
                            undoLabel: 'Undo',
                            onUndo: () => {},
                          })
                        }
                      >
                        Trigger toast
                      </Button>
                    </div>
                  ),
                },
                {
                  id: 'skeletons',
                  label: 'Loading',
                  content: (
                    <div className="space-y-3">
                      <Skeleton className="h-5 w-1/3" />
                      <Skeleton className="h-12 w-full rounded-[14px]" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  ),
                },
                {
                  id: 'faq',
                  label: 'Accordion',
                  content: (
                    <Accordion
                      items={[
                        {
                          id: 'own',
                          title: 'Do I own the files after purchase?',
                          content:
                            'Yes. Every purchase includes a lifetime personal licence and direct download.',
                        },
                        {
                          id: 'pay',
                          title: 'How are payments verified?',
                          content:
                            'Orders are priced and verified on the server in USD via Razorpay or PayPal.',
                        },
                      ]}
                    />
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Precision dialog"
        description="Keyboard-trapped modal with Escape close and backdrop blur."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => setDialogOpen(false)}>
            Confirm
          </Button>
        </div>
      </Dialog>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Precision drawer"
        description="Right-anchored on desktop, swipeable sheet on mobile."
      >
        <div className="p-5 space-y-4">
          <p className="text-sm text-ink-2">
            Used for the shopping bag, download manifests, and mobile filter trays.
          </p>
          <Button variant="primary" fullWidth onClick={() => setSheetOpen(false)}>
            Done
          </Button>
        </div>
      </Sheet>
    </section>
  );
}
