import React, { useEffect, useMemo, useState } from "react";
import { Platform, Share, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Button,
  SegmentedButtons,
  Text,
} from "react-native-paper";
import { Card, ScreenShell } from "../../components/AppUI";
import { colors } from "../../theme/tokens";
import { useAppTheme } from "../../context/ThemeContext";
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
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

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
    } catch {}
  };

  return (
    <ScreenShell
      title="Attendance History"
      subtitle="Daily punch, shift & hours log"
      onBack={onBack}
    >
      <Card
        style={{
          ...styles.summaryCard,
          ...(isDark ? { backgroundColor: "#0F172A", borderColor: "#1E293B" } : {}),
        }}
      >
        <View style={styles.summaryTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.summaryEyebrow, isDark && { color: "#93C5FD" }]}>ATTENDANCE OVERVIEW</Text>
            <Text style={[styles.summaryTitle, isDark && { color: "#F8FAFC" }]}>Your attendance records</Text>
            <Text style={[styles.summarySub, isDark && { color: "#94A3B8" }]}>
              {filtered.length} record{filtered.length === 1 ? "" : "s"} shown
            </Text>
          </View>
          <Button
            mode="outlined"
            compact
            icon="download-outline"
            onPress={handleExport}
            style={[styles.exportBtn, isDark && { borderColor: "#334155" }]}
            textColor={isDark ? "#93C5FD" : colors.primary}
          >
            Export
          </Button>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, isDark && { backgroundColor: "#111C30", borderColor: "#24324A" }]}>
            <View style={[styles.statIcon, { backgroundColor: isDark ? "#172554" : "#EFF6FF" }]}>
              <Ionicons name="calendar-outline" size={16} color="#2563EB" />
            </View>
            <Text style={[styles.statVal, { color: isDark ? "#F8FAFC" : colors.navy }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, isDark && { color: "#94A3B8" }]}>Total Days</Text>
          </View>
          <View style={[styles.statCard, isDark && { backgroundColor: "#111C30", borderColor: "#24324A" }]}>
            <View style={[styles.statIcon, { backgroundColor: isDark ? "#052E2B" : "#ECFDF5" }]}>
              <Ionicons name="checkmark-circle-outline" size={16} color="#059669" />
            </View>
            <Text style={[styles.statVal, { color: "#059669" }]}>{stats.present}</Text>
            <Text style={[styles.statLabel, isDark && { color: "#94A3B8" }]}>Present</Text>
          </View>
          <View style={[styles.statCard, isDark && { backgroundColor: "#111C30", borderColor: "#24324A" }]}>
            <View style={[styles.statIcon, { backgroundColor: isDark ? "#3A2505" : "#FFFBEB" }]}>
              <Ionicons name="alert-circle-outline" size={16} color="#D97706" />
            </View>
            <Text style={[styles.statVal, { color: "#D97706" }]}>{stats.late}</Text>
            <Text style={[styles.statLabel, isDark && { color: "#94A3B8" }]}>Late</Text>
          </View>
        </View>
      </Card>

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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, isDark && { color: "#94A3B8" }]}>Loading attendance history...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: "#0F172A", borderColor: "#1E293B" } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: "#1E293B" }]}>
            <Ionicons name="calendar-clear-outline" size={28} color={isDark ? "#93C5FD" : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: "#F1F5F9" }]}>No attendance records found</Text>
          <Text style={[styles.emptySub, isDark && { color: "#94A3B8" }]}>
            Your daily check-in &amp; check-out logs will appear here.
          </Text>
        </Card>
      ) : (
        filtered.map((item, idx) => {
          const st = item.attendance_type || item.status || "Present";
          const isPresent = st === "Present" || st === "WFH";
          const isLate = st === "Late";
          const accent = isPresent ? "#059669" : isLate ? "#D97706" : colors.primary;
          const badgeBg = isDark
            ? isPresent
              ? "#052E2B"
              : isLate
                ? "#3A2505"
                : "#172554"
            : isPresent
              ? "#ECFDF5"
              : isLate
                ? "#FFFBEB"
                : "#EFF6FF";
          const badgeFg = isDark
            ? isPresent
              ? "#6EE7B7"
              : isLate
                ? "#FCD34D"
                : "#93C5FD"
            : accent;
          const checkIn = item.checkIn || item.check_in || "—";
          const checkOut = item.checkOut || item.check_out || "—";
          const hours = item.total_hours || item.workHours || item.work_hours || "—";
          const mode = item.workMode || item.work_mode || "Office";
          const dateLabel = String(item.attendance_date || item.date || "").slice(0, 10) || "—";

          return (
            <View
              key={item.id || idx}
              style={[styles.logCard, isDark && { backgroundColor: "#0F172A", borderColor: "#1E293B" }]}
            >
              <View style={[styles.logAccent, { backgroundColor: accent }]} />
              <View style={styles.logMain}>
                <View style={styles.logTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.date, isDark && { color: "#F1F5F9" }]}>{dateLabel}</Text>
                    <View style={styles.modeRow}>
                      <Ionicons
                        name={mode === "WFH" ? "home-outline" : mode === "Hybrid" ? "swap-horizontal-outline" : "business-outline"}
                        size={12}
                        color={isDark ? "#94A3B8" : colors.textMuted}
                      />
                      <Text style={[styles.modeText, isDark && { color: "#94A3B8" }]}>{mode}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.statusBadgeText, { color: badgeFg }]}>{st}</Text>
                  </View>
                </View>

                <View style={[styles.metaGrid, isDark && { backgroundColor: "#111C30", borderColor: "#24324A" }]}>
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, isDark && { color: "#94A3B8" }]}>Check In</Text>
                    <Text style={[styles.metaValue, isDark && { color: "#E2E8F0" }]}>{checkIn}</Text>
                  </View>
                  <View style={[styles.metaDivider, isDark && { backgroundColor: "#24324A" }]} />
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, isDark && { color: "#94A3B8" }]}>Check Out</Text>
                    <Text style={[styles.metaValue, isDark && { color: "#E2E8F0" }]}>{checkOut}</Text>
                  </View>
                  <View style={[styles.metaDivider, isDark && { backgroundColor: "#24324A" }]} />
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, isDark && { color: "#94A3B8" }]}>Hours</Text>
                    <Text style={[styles.metaValue, { color: isDark ? "#93C5FD" : colors.primary }]}>{hours}</Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  summaryCard: { padding: 18, borderRadius: 22, gap: 16 },
  summaryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  summaryEyebrow: { color: colors.primary, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  summaryTitle: { color: colors.navy, fontSize: 20, fontWeight: "900", marginTop: 6, letterSpacing: -0.3 },
  summarySub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: "600" },
  exportBtn: { borderRadius: 10, borderColor: "#CBD5E1" },

  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 8,
    gap: 5,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  statVal: { fontWeight: "900", fontSize: 22 },
  statLabel: { color: colors.textSecondary, fontWeight: "700", fontSize: 10, textAlign: "center" },

  center: { paddingVertical: 28, alignItems: "center", gap: 10 },
  loadingText: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  emptyCard: { alignItems: "center", paddingVertical: 28, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: "#EFF6FF", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: "800" },
  emptySub: { color: colors.textSecondary, fontSize: 12, textAlign: "center" },

  logCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    overflow: "hidden",
  },
  logAccent: { width: 5 },
  logMain: { flex: 1, padding: 14, gap: 14 },
  logTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  date: { fontWeight: "800", color: colors.navy, fontSize: 15 },
  modeRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  modeText: { color: colors.textMuted, fontSize: 11, fontWeight: "600" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  statusBadgeText: { fontSize: 11, fontWeight: "800" },

  metaGrid: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#EDF2F7",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  metaItem: { flex: 1, gap: 4 },
  metaLabel: { color: colors.textMuted, fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.3 },
  metaValue: { color: colors.text, fontSize: 13, fontWeight: "800" },
  metaDivider: { width: 1, height: 28, backgroundColor: "#E2E8F0", marginHorizontal: 8 },
});
