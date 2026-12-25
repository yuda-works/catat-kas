"use client"

import { Search } from "lucide-react"
import { useTranslations } from "next-intl"
import { useMemo, useState, useTransition } from "react"
import { toast } from "sonner"

import { deletePersonAction } from "@/app/people/actions"
import { PeopleDialog } from "@/components/people/people-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useRouter } from "@/i18n/navigation"
import type { Person } from "@/lib/repositories/people"

type PeopleTableProps = {
  people: Person[]
}

export function PeopleTable({ people }: PeopleTableProps) {
  const t = useTranslations("ui")

  const router = useRouter()

  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isPending, startTransition] = useTransition()

  const filteredPeople = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return people

    return people.filter((person) =>
      person.name.toLowerCase().includes(keyword)
    )
  }, [people, search])

  const pageCount = Math.max(1, Math.ceil(filteredPeople.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const paginatedPeople = filteredPeople.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  function handleDelete(id: string) {
    const confirmed = window.confirm(t("apakahAndaYakinInginMenghapusPihakIni"))

    if (!confirmed) return

    const formData = new FormData()
    formData.set("id", id)

    startTransition(async () => {
      const result = await deletePersonAction(formData)

      if (result.success) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message ?? t("gagalMenghapusPihak"))
      }
    })
  }

  function handleAdd() {
    setSelectedPerson(null)
    setDialogOpen(true)
  }

  function handleEdit(person: Person) {
    setSelectedPerson(person)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder={t("cariNamaPihak")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            className="pl-9"
          />
        </div>

        <Button onClick={handleAdd} className="w-full sm:w-auto">
          {t("tambahPihak")}
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {search.trim()
            ? t("peopleSearchCount", {
                found: filteredPeople.length,
                total: people.length,
              })
            : t("peopleCount", { count: people.length })}
        </p>
      </div>

      <div className="space-y-3 md:hidden">
        {filteredPeople.length === 0 ? (
          <Card size="sm">
            <CardContent className="text-muted-foreground py-2 text-center text-sm">
              {search.trim()
                ? t("pihakYangDicariTidakDitemukan")
                : t("belumAdaDataPihak")}
            </CardContent>
          </Card>
        ) : (
          paginatedPeople.map((person) => (
            <Card key={person.id} size="sm">
              <CardHeader>
                <CardTitle className="truncate font-semibold">
                  {person.name}
                </CardTitle>
                <CardDescription className="text-xs">
                  {person.phone || "-"}
                </CardDescription>
                <CardAction className="flex shrink-0 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(person)}
                  >
                    {t("edit")}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleDelete(person.id)}
                  >
                    {t("hapus")}
                  </Button>
                </CardAction>
              </CardHeader>
              {person.notes && (
                <CardContent>
                  <p className="text-muted-foreground line-clamp-2 text-xs">
                    {person.notes}
                  </p>
                </CardContent>
              )}
            </Card>
          ))
        )}
      </div>

      <div className="hidden rounded-md border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("nama")}</TableHead>
              <TableHead>{t("nomorTelepon2")}</TableHead>
              <TableHead>{t("catatan")}</TableHead>
              <TableHead className="text-right">{t("aksi")}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredPeople.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-muted-foreground h-24 text-center"
                >
                  {search.trim()
                    ? t("pihakYangDicariTidakDitemukan")
                    : t("belumAdaDataPihak")}
                </TableCell>
              </TableRow>
            ) : (
              paginatedPeople.map((person) => (
                <TableRow key={person.id}>
                  <TableCell className="font-medium">{person.name}</TableCell>
                  <TableCell>{person.phone || "-"}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {person.notes || "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(person)}
                      >
                        {t("edit")}
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleDelete(person.id)}
                      >
                        {t("hapus")}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">{t("barisPerHalaman")}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="h-8 w-20 justify-between px-3 font-normal"
              >
                {pageSize}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-20">
              <DropdownMenuRadioGroup
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value))
                  setPage(1)
                }}
              >
                {[10, 20, 50, 100].map((size) => (
                  <DropdownMenuRadioItem key={size} value={String(size)}>
                    {size}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="text-muted-foreground">
            {filteredPeople.length === 0
              ? "0"
              : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredPeople.length)}`}{" "}
            {t("dari")} {filteredPeople.length}
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            {t("sebelumnya")}
          </Button>
          <span className="text-muted-foreground text-sm">
            {t("pageOf", { page: currentPage, total: pageCount })}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            {t("berikutnya")}
          </Button>
        </div>
      </div>

      <PeopleDialog
        person={selectedPerson}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  )
}
