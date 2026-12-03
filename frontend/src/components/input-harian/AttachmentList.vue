<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { toast } from "vue-sonner";
import { Paperclip, X } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";
import { ApiError, attachmentFileUrl, type AttachmentItem } from "@/lib/api";
import { formatUkuranFile, labelTipeFile } from "@/lib/attachment";
import { useDeleteAttachment, useUploadAttachment } from "@/composables/useTaskLogs";

const props = defineProps<{
  taskLogId: number | null;
  items: AttachmentItem[];
  readonly?: boolean; // riwayat orang lain: hanya baca (ADR-0034)
}>();

const bisaUbah = computed(() => props.taskLogId !== null && !props.readonly);
const MAX_FILES_PER_LOG = 5;
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const uploadMutation = useUploadAttachment();
const deleteMutation = useDeleteAttachment();

const fileInput = useTemplateRef<HTMLInputElement>("fileInput");

function bukaDialogFile() {
  fileInput.value?.click();
}

// Validasi ringan di klien (fail-fast, hemat round-trip) — validasi asli tetap di server
// (signature file sungguhan + hitungan dari DB, ADR-0016), ini cuma UX.
// Dipakai bersama oleh pilih-file, tempel (Ctrl+V), dan seret-lepas (drag & drop).
async function uploadFiles(files: File[]) {
  if (!bisaUbah.value || files.length === 0) return;
  const sisa = MAX_FILES_PER_LOG - props.items.length;
  if (sisa <= 0) {
    toast.error("Maksimal 5 lampiran per pekerjaan.");
    return;
  }
  const kandidat = files.slice(0, sisa);
  if (files.length > sisa) toast.error(`Hanya ${sisa} lampiran lagi yang muat, sisanya diabaikan.`);

  for (const file of kandidat) {
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.error(`${file.name || "File"}: hanya JPG/PNG yang diizinkan.`);
      continue;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast.error(`${file.name || "File"}: ukuran maksimal 5 MB.`);
      continue;
    }
    try {
      await uploadMutation.mutateAsync({ taskLogId: props.taskLogId!, file });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Gagal unggah lampiran, coba lagi.");
    }
  }
}

async function onFileSelected(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = "";
  await uploadFiles(files);
}

// Tempel screenshot: aktif saat area ini sedang fokus (klik area lalu Ctrl+V). Teks biasa
// dibiarkan lewat supaya tempel di kolom catatan tidak terganggu.
async function onPaste(e: ClipboardEvent) {
  const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
  if (files.length === 0) return;
  e.preventDefault();
  await uploadFiles(files);
}

const dragOver = ref(false);
async function onDrop(e: DragEvent) {
  dragOver.value = false;
  await uploadFiles(Array.from(e.dataTransfer?.files ?? []));
}

async function remove(id: number) {
  try {
    await deleteMutation.mutateAsync(id);
  } catch (err) {
    toast.error(err instanceof ApiError ? err.message : "Gagal menghapus lampiran, coba lagi.");
  }
}
</script>

<template>
  <div
    class="grid gap-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    :class="dragOver && bisaUbah ? 'ring-2 ring-primary bg-primary/5' : ''"
    :tabindex="bisaUbah ? 0 : undefined"
    @paste="onPaste"
    @dragover.prevent="dragOver = bisaUbah"
    @dragleave="dragOver = false"
    @drop.prevent="onDrop"
  >
    <AttachmentGroup v-if="items.length > 0">
      <Attachment v-for="a in items" :key="a.id" orientation="vertical">
        <AttachmentTrigger as="a" :href="attachmentFileUrl(a.id)" target="_blank" rel="noopener" :aria-label="`Buka ${a.namaAsli}`" />
        <AttachmentMedia variant="image">
          <img :src="attachmentFileUrl(a.id)" :alt="a.namaAsli" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>{{ a.namaAsli }}</AttachmentTitle>
          <AttachmentDescription>{{ labelTipeFile(a.fileType) }} · {{ formatUkuranFile(a.ukuranBytes) }}</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions v-if="!readonly">
          <AttachmentAction
            aria-label="Hapus lampiran"
            :disabled="deleteMutation.isPending.value"
            @click="remove(a.id)"
          >
            <X class="size-3.5" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
    </AttachmentGroup>

    <input
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png"
      multiple
      class="hidden"
      @change="onFileSelected"
    />
    <Button
      v-if="bisaUbah && items.length < MAX_FILES_PER_LOG"
      type="button"
      size="sm"
      variant="outline"
      class="justify-self-start"
      :disabled="uploadMutation.isPending.value"
      @click="bukaDialogFile"
    >
      <Paperclip class="mr-1 size-4" />
      {{ uploadMutation.isPending.value ? "Mengunggah..." : "Lampiran" }}
    </Button>
    <p v-if="bisaUbah && items.length < MAX_FILES_PER_LOG" class="text-xs text-muted-foreground">
      Atau seret gambar ke sini, atau klik area ini lalu tekan Ctrl+V untuk menempel screenshot.
    </p>
  </div>
</template>
