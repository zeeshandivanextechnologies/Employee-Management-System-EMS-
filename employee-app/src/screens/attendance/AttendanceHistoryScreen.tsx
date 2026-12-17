import React, { useEffect, useMemo, useState } from "react";
import { Platform, Share, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Chip,
  SegmentedButtons,
  Text,
} from "react-native-paper";
import { Card, ScreenShell } from "../../components/AppUI";
import { colors } from "../../theme/tokens";
import { useAppTheme } from "../../context/ThemeContext";
import { useDarkOverrides } from "../../theme/darkStyles";
import { apiClient, getEmployeeCode } from "../../config/api";

interface AttendanceRow {
  id: string | number;
  date: string;
  checkIn?: string;
  checkOut?: string;
  check_in?: string;
  check_out?: string;
  workHours?: string;
  attendance_type?: string;
  attendance_date?: string;
  total_hours?: string | number;
  work_hours?: string;
  status: string;
  workMode?: string;
  work_mode?: string;
}

export default function AttendanceHistoryScreen({
  onBack,
}: {
  onBack?: () => void;
}) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const dk = useDarkOverrides();
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    let active = true;
    apiClient
      .get(`/attendance/my-records?employeeId=${encodeURIComponent(empCode)}`)
      .then((res) => {
        const data = res.data;
        if (!active) return;
        const rows = Array.isArray(data?.records)
          ? data.records
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.attendance)
              ? data.attendance
              : [];
        setRecords(rows);
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    const handleExport = async () => {
      const header = "Date,Status,CheckIn,CheckOut,Hours";
      const lines = filtered.map((r) =>
        [
          String(r.attendance_date || r.date || "").slice(0, 10),
          r.attendance_type || r.status || "Present",
          r.checkIn || r.check_in || "—",
          r.checkOut || r.check_out || "—",
          r.total_hours || r.workHours || r.work_hours || "—",
        ].join(","),
      );
      const csv = [header, ...lines].join("\n");
      try {
        if (Platform.OS === "web" && typeof document !== "undefined") {
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `attendance-${empCode}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        } else {
          await Share.share({ message: csv });
        }
      } catch { }
    };

    return () => {
      active = false;
    };
  }, [empCode]);

  const filtered = useMemo(
    () =>
      records.filter(
        (r) => filter === "All" || (r.attendance_type || r.status) === filter,
      ),
    [records, filter],
  );

  const stats = useMemo(() => {
    return {
      present: records.filter((r) => {
        const st = r.attendance_type || r.status;
        return st === "Present" || st === "WFH";
      }).length,
      late: records.filter((r) => (r.attendance_type || r.status) === "Late")
        .length,
      total: records.length,
    };
  }, [records]);

  const handleExport = async () => {
    const header = "Date,Status,CheckIn,CheckOut,Hours";
    const lines = filtered.map((r) =>
      [
        String(r.attendance_date || r.date || "").slice(0, 10),
        r.attendance_type || r.status || "Present",
        r.checkIn || r.check_in || "—",
        r.checkOut || r.check_out || "—",
        r.total_hours || r.workHours || r.work_hours || "—",
      ].join(","),
    );
    const csv = [header, ...lines].join("\n");
    try {
      if (Platform.OS === "web" && typeof document !== "undefined") {
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `attendance-${empCode}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ message: csv });
      }
    } catch { }
  };

  return (
    <ScreenShell
      title="Attendance History"
      subtitle="Daily punch, shift & hours log"
      onBack={onBack}
    >
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text
            variant="titleLarge"
            style={[styles.statVal, { color: colors.navy }, dk.text]}
          >
            {stats.total}
          </Text>
          <Text variant="labelSmall" style={[styles.statLabel, dk.muted]}>
            Total Days
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text
            variant="titleLarge"
            style={[styles.statVal, { color: colors.success }, dk.success]}
          >
            {stats.present}
          </Text>
          <Text variant="labelSmall" style={[styles.statLabel, dk.muted]}>
            Present
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text
            variant="titleLarge"
            style={[styles.statVal, { color: colors.warning }, dk.warning]}
          >
            {stats.late}
          </Text>
          <Text variant="labelSmall" style={[styles.statLabel, dk.muted]}>
            Late
          </Text>
        </Card>
      </View>

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        density="small"
        buttons={[
          { value: "All", label: "All" },
          { value: "Present", label: "Present" },
          { value: "Late", label: "Late" },
          { value: "WFH", label: "WFH" },
        ]}
      />
      <Button
        mode="outlined"
        compact
        icon="download-outline"
        onPress={handleExport}
        style={{ alignSelf: "flex-end", borderRadius: 10 }}
      >
        Export CSV
      </Button>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={[styles.date, dk.text]}>
            No attendance records found
          </Text>
          <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
            Your daily check-in &amp; check-out logs will appear here.
          </Text>
        </Card>
      ) : (
        filtered.map((item, idx) => {
          const st = item.attendance_type || item.status || "Present";
          const isPresent = st === "Present" || st === "WFH";
          const isLate = st === "Late";
          const bg = isPresent
            ? colors.successLight
            : isLate
              ? colors.warningLight
              : colors.primaryLight;
          const fg = isPresent
            ? colors.success
            : isLate
              ? colors.warning
              : colors.primary;
          const checkIn = item.checkIn || item.check_in || "—";
          const checkOut = item.checkOut || item.check_out || "—";
          const hours =
            item.total_hours || item.workHours || item.work_hours || "—";
          const mode = item.workMode || item.work_mode || "Office";

          const handleExport = async () => {
            const header = "Date,Status,CheckIn,CheckOut,Hours";
            const lines = filtered.map((r) =>
              [
                String(r.attendance_date || r.date || "").slice(0, 10),
                r.attendance_type || r.status || "Present",
                r.checkIn || r.check_in || "—",
                r.checkOut || r.check_out || "—",
                r.total_hours || r.workHours || r.work_hours || "—",
              ].join(","),
            );
            const csv = [header, ...lines].join("\n");
            try {
              if (Platform.OS === "web" && typeof document !== "undefined") {
                const blob = new Blob([csv], {
                  type: "text/csv;charset=utf-8;",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `attendance-${empCode}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              } else {
                await Share.share({ message: csv });
              }
            } catch { }
          };

          return (
            <Card key={item.id || idx} style={styles.card}>
              <View style={styles.row}>
                <Text variant="titleSmall" style={[styles.date, dk.text]}>
                  {String(item.attendance_date || item.date || "").slice(0, 10)}{" "}
                  • {mode}
                </Text>
                <Chip
                  compact
                  style={{ backgroundColor: isDark ? "#1E293B" : bg }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: isDark
                      ? isPresent ? "#6EE7B7" : isLate ? "#FCD34D" : "#93C5FD"
                      : fg,
                  }}
                >
                  {st}
                </Chip>
              </View>
              <View style={styles.row}>
                <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                  In: {checkIn} → Out: {checkOut}
                </Text>
                <Text variant="bodySmall" style={[styles.hours, dk.primary]}>
                  {hours}
                </Text>
              </View>
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", paddingVertical: 12, gap: 2 },
  statVal: { fontWeight: "900" },
  statLabel: { color: colors.textSecondary, fontWeight: "700" },
  center: { paddingVertical: 28, alignItems: "center" },
  emptyCard: { alignItems: "center", paddingVertical: 22, gap: 4 },
  card: { gap: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: { fontWeight: "800", color: colors.navy },
  meta: { color: colors.textSecondary, fontWeight: "600" },
  hours: { color: colors.primary, fontWeight: "800" },
});
