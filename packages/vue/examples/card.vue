<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Starter</CardTitle>
      <CardDescription>For small teams getting started.</CardDescription>
    </CardHeader>
    <CardContent>…</CardContent>
    <CardFooter>
      <Button size="sm">Choose plan</Button>
    </CardFooter>
  </Card>
</template>
