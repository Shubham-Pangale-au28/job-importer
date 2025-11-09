import axios from "axios"
import { parseStringPromise } from "xml2js"
import logger from "../config/logger"
import type { FetchedJob } from "../types"

const parseXmlToJson = async (xmlData: string): Promise<any> => {
  try {
    const result = await parseStringPromise(xmlData)
    return result
  } catch (error) {
    logger.error("XML parsing error:", error)
    throw new Error("Failed to parse XML data")
  }
}

const extractJobsFromJobicy = (data: any): FetchedJob[] => {
  try {
    const items = data.rss?.channel?.[0]?.item || []
    return items.map((item: any) => ({
      title: item.title?.[0] || "N/A",
      description: item.description?.[0] || "N/A",
      company: item["company"]?.[0] || item["author"]?.[0] || "N/A",
      location: item["job_location"]?.[0] || item["location"]?.[0] || "N/A",
      jobType: item["job_type"]?.[0] || "N/A",
      category: item["job_categories"]?.[0] || "N/A",
      salary: item["salary"]?.[0],
      jobUrl: item.link?.[0] || item.guid?.[0] || "",
      externalId: item.guid?.[0] || item.link?.[0] || "",
      publishedDate: new Date(item.pubDate?.[0] || Date.now()),
      deadlineDate: item["deadline"]?.[0] ? new Date(item["deadline"][0]) : undefined,
    }))
  } catch (error) {
    logger.error("Error extracting jobs from Jobicy:", error)
    return []
  }
}

const extractJobsFromHigherEd = (data: any): FetchedJob[] => {
  try {
    const items = data.rss?.channel?.[0]?.item || []
    return items.map((item: any) => ({
      title: item.title?.[0] || "N/A",
      description: item.description?.[0] || "N/A",
      company: item["source"]?.[0] || "Higher Ed Jobs",
      location: item["category"]?.[0] || "N/A",
      jobType: "Academic",
      category: "Education",
      salary: undefined,
      jobUrl: item.link?.[0] || "",
      externalId: item.guid?.[0] || item.link?.[0] || "",
      publishedDate: new Date(item.pubDate?.[0] || Date.now()),
    }))
  } catch (error) {
    logger.error("Error extracting jobs from Higher Ed:", error)
    return []
  }
}

export const fetchJobsFromAPI = async (sourceUrl: string, source: string): Promise<FetchedJob[]> => {
  try {
    logger.info(`Fetching jobs from: ${sourceUrl}`)

    const response = await axios.get(sourceUrl, {
      timeout: 10000,
      headers: {
        "User-Agent": "Job-Importer/1.0",
      },
    })

    const xmlData = response.data
    const jsonData = await parseXmlToJson(xmlData)

    let jobs: FetchedJob[] = []
    if (source.includes("jobicy")) {
      jobs = extractJobsFromJobicy(jsonData)
    } else if (source.includes("higheredjobs")) {
      jobs = extractJobsFromHigherEd(jsonData)
    }

    logger.info(`Successfully fetched ${jobs.length} jobs from ${source}`)
    return jobs
  } catch (error) {
    logger.error(`Error fetching jobs from ${sourceUrl}:`, error)
    throw error
  }
}
